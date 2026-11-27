/*
 * BOOKING MODEL
 * Handles database operations related to customer reservations.
 * Provides functions for checking room availability, calculating prices,
 * creating bookings, retrieving reservations, updating booking information
 * and managing booking statuses.
 *
 * Uses database transactions and row-level locking during booking
 * creation and modification to help prevent overlapping reservations.
 */

// Import the shared MySQL database connection pool.
import db from "../db.js";


// ==========================================
// GET ROOM INFORMATION
// ==========================================

// Retrieve the selected room and its associated hotel information.
export async function getBookingRoom(roomId) {

    // Join the rooms and hotels tables using the hotel ID.
    const sql = `
        SELECT
            rooms.*,
            hotels.hotel_name
        FROM rooms
        INNER JOIN hotels
            ON rooms.hotel_id = hotels.hotel_id
        WHERE rooms.room_id = ?
    `;

    // Execute the parameterized query using the selected room ID.
    const [rows] = await db.execute(sql, [roomId]);

    // Return the matching room record or undefined if no room is found.
    return rows[0];
}


// ==========================================
// CHECK AVAILABILITY AND CALCULATE PRICE
// ==========================================

/*
 * Check whether a room is available for the selected reservation dates
 * and calculate the total booking price.
 *
 * Parameters:
 * connection: Active database connection used by the transaction.
 * roomId: Unique ID of the selected room.
 * checkIn: Requested check-in date.
 * checkOut: Requested check-out date.
 * excludedBookingId: Optional booking ID to exclude when editing.
 */

async function calculateBookingPrice(
    connection,
    roomId,
    checkIn,
    checkOut,
    excludedBookingId = null
) {

    // Retrieve the room price and availability status.
    // FOR UPDATE locks the selected room record during the transaction
    // to help prevent concurrent booking conflicts.
    const [rooms] = await connection.execute(`
        SELECT room_price, is_available
        FROM rooms
        WHERE room_id = ?
        FOR UPDATE
    `, [roomId]);

    const room = rooms[0];

    // Ensure the selected room exists in the database.
    if (!room) {
        throw new Error("Room not found.");
    }

    // Reject reservations for rooms marked as unavailable.
    if (Number(room.is_available) !== 1) {
        throw new Error("This room is unavailable.");
    }

    // Search for existing pending or confirmed reservations
    // that overlap with the requested booking dates.
    // Cancelled and completed bookings do not block these dates.
    let sql = `
        SELECT booking_id
        FROM bookings
        WHERE room_id = ?
        AND status IN ('pending', 'confirmed')
        AND check_in_date < ?
        AND check_out_date > ?
    `;

    // Supply the room ID and requested dates as query parameters.
    const values = [roomId, checkOut, checkIn];

    // Exclude the current reservation when editing an existing booking.
    // This prevents the booking from conflicting with itself.
    if (excludedBookingId !== null) {

        sql += " AND booking_id != ?";

        values.push(excludedBookingId);
    }

    // Lock matching booking records during the transaction.
    sql += " FOR UPDATE";

    const [existingBookings] =
        await connection.execute(sql, values);

    // Reject the reservation if an overlapping booking is found.
    if (existingBookings.length > 0) {

        throw new Error(
            "This room is already booked for the selected dates."
        );
    }

    // Convert the selected dates into UTC Date objects
    // to avoid differences caused by local time zones.
    const start = new Date(`${checkIn}T00:00:00Z`);
    const end = new Date(`${checkOut}T00:00:00Z`);

    // Calculate the number of nights by dividing the difference
    // between the dates by the number of milliseconds in one day.
    const nights = (end - start) / 86400000;

    // Ensure the reservation contains a positive whole number of nights.
    if (!Number.isInteger(nights) || nights <= 0) {
        throw new Error("Invalid booking dates.");
    }

    // Convert the nightly price into cents before multiplication
    // to reduce floating-point rounding errors.
    const totalCents =
        Math.round(Number(room.room_price) * 100) * nights;

    // Ensure the calculated price is a safe integer, is not negative
    // and does not exceed the supported database price limit.
    if (
        !Number.isSafeInteger(totalCents) ||
        totalCents < 0 ||
        totalCents > 9999999999
    ) {
        throw new Error("Invalid booking price.");
    }

    // Convert the total price back into currency units
    // and return it with two decimal places.
    return (totalCents / 100).toFixed(2);
}


// ==========================================
// CREATE BOOKING
// ==========================================

// Create a new reservation associated with a registered customer.
export async function createBooking(booking) {

    // Obtain a dedicated database connection for the transaction.
    const connection = await db.getConnection();

    try {

        // Start a transaction to keep the availability check
        // and booking creation within the same database operation.
        await connection.beginTransaction();

        // Verify room availability and calculate the booking price
        // using the current nightly rate stored in the database.
        const price = await calculateBookingPrice(
            connection,
            booking.room_id,
            booking.check_in_date,
            booking.check_out_date
        );

        // Generate a unique booking reference using a random UUID.
        const reference = crypto.randomUUID();

        // Insert the reservation into the bookings table.
        // Associate the reservation with the customer's account.
        // All newly created bookings initially have a pending status.
        await connection.execute(`
            INSERT INTO bookings (
                customer_id,
                room_id,
                customer_name,
                customer_email,
                customer_phone,
                check_in_date,
                check_out_date,
                price,
                status,
                booking_reference
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
        `, [

            // Supply the booking details in the same order
            // as the corresponding SQL placeholders.
            booking.customer_id,
            booking.room_id,
            booking.customer_name,
            booking.customer_email,
            booking.customer_phone,
            booking.check_in_date,
            booking.check_out_date,
            price,
            reference

        ]);

        // Commit the transaction after successful booking creation.
        await connection.commit();

        // Return the generated reference for the booking confirmation page.
        return reference;

    } catch (error) {

        // Undo uncommitted database changes if an error occurs.
        await connection.rollback();

        // Pass the error back to the controller for handling.
        throw error;

    } finally {

        // Release the database connection back to the connection pool
        // regardless of whether the operation succeeds or fails.
        connection.release();
    }
}


// ==========================================
// COMMON BOOKING SELECT QUERY
// ==========================================

// Define a reusable SQL query for retrieving reservation information.
// Include the associated room and hotel details to avoid repeating
// the same SELECT statement in multiple booking functions.
// Format reservation dates consistently using YYYY-MM-DD.
const bookingSelect = `
    SELECT
        bookings.*,

        DATE_FORMAT(
            bookings.check_in_date, '%Y-%m-%d'
        ) AS check_in_date,

        DATE_FORMAT(
            bookings.check_out_date, '%Y-%m-%d'
        ) AS check_out_date,

        rooms.room_number,
        rooms.room_type,
        rooms.room_price,
        rooms.image_path,
        rooms.hotel_id,
        hotels.hotel_name

    FROM bookings

    INNER JOIN rooms
        ON bookings.room_id = rooms.room_id

    INNER JOIN hotels
        ON rooms.hotel_id = hotels.hotel_id
`;


// ==========================================
// GET ALL BOOKINGS
// ==========================================

// Retrieve reservations with optional search and status filters.
// Used by the Admin and Staff booking management page.
export default async function getBookings(filters = {}) {

    // Start with the common booking query.
    // WHERE 1 = 1 allows additional conditions to be appended using AND.
    let sql = bookingSelect + " WHERE 1 = 1";

    // Store parameter values for the dynamically constructed query.
    const values = [];

    // Apply the search filter when a search term is provided.
    if (filters.search) {

        // Search across customer information, hotel name, room number,
        // booking reference and booking ID.
        // Convert the numeric booking ID into text for partial matching.
        sql += `
            AND (
                bookings.customer_name LIKE ?
                OR bookings.customer_email LIKE ?
                OR bookings.customer_phone LIKE ?
                OR hotels.hotel_name LIKE ?
                OR rooms.room_number LIKE ?
                OR bookings.booking_reference LIKE ?
                OR CAST(bookings.booking_id AS CHAR) LIKE ?
            )
        `;

        // Add wildcard characters to allow partial search matches.
        const search = `%${filters.search}%`;

        // Supply the search term for each of the seven placeholders.
        values.push(
            search,
            search,
            search,
            search,
            search,
            search,
            search
        );
    }

    // Filter reservations according to the selected booking status.
    if (filters.status) {

        sql += " AND bookings.status = ?";

        values.push(filters.status);
    }

    // Sort reservations by booking ID in descending order
    // so that newer booking records appear first.
    sql += " ORDER BY bookings.booking_id DESC";

    // Execute the parameterized query using the collected filter values.
    const [rows] = await db.execute(sql, values);

    // Return all reservations matching the selected filters.
    return rows;
}


// ==========================================
// GET BOOKING BY ID
// ==========================================

// Retrieve an individual reservation using its unique booking ID.
export async function getBookingById(bookingId) {

    // Reuse the common booking query and restrict the results
    // to the specified booking ID.
    const [rows] = await db.execute(
        bookingSelect + " WHERE bookings.booking_id = ?",
        [bookingId]
    );

    // Return the matching booking or undefined if no booking is found.
    return rows[0];
}


// ==========================================
// GET BOOKING BY REFERENCE
// ==========================================

// Retrieve a reservation using its unique booking reference.
// Used when displaying booking confirmation information.
export async function getBookingByReference(reference) {

    // Search for the reservation matching the supplied reference.
    const [rows] = await db.execute(
        bookingSelect +
        " WHERE bookings.booking_reference = ?",
        [reference]
    );

    // Return the matching reservation or undefined if none is found.
    return rows[0];
}


// ==========================================
// EDIT BOOKING
// ==========================================

// Update an existing reservation's customer information,
// reservation dates and calculated total price.
export async function updateBooking(bookingId, booking) {

    // Obtain a dedicated database connection for the transaction.
    const connection = await db.getConnection();

    try {

        // Start a transaction for the booking update operation.
        await connection.beginTransaction();

        // Retrieve the room ID associated with the existing reservation.
        // Only pending and confirmed bookings are eligible for editing.
        const [rows] = await connection.execute(`
            SELECT room_id
            FROM bookings
            WHERE booking_id = ?
            AND status IN ('pending', 'confirmed')
        `, [bookingId]);

        const existingBooking = rows[0];

        // Reject the update if the booking does not exist
        // or its current status does not permit editing.
        if (!existingBooking) {
            throw new Error("This booking cannot be edited.");
        }

        // Recheck room availability for the updated reservation dates
        // and recalculate the total price.
        // Exclude the current booking ID from the overlap check.
        const price = await calculateBookingPrice(
            connection,
            existingBooking.room_id,
            booking.check_in_date,
            booking.check_out_date,
            bookingId
        );

        // Update the customer's contact information, reservation dates
        // and recalculated price.
        // Restrict updates to pending or confirmed reservations
        // whose existing check-in date is today or later.
        const [result] = await connection.execute(`
            UPDATE bookings
            SET
                customer_name = ?,
                customer_email = ?,
                customer_phone = ?,
                check_in_date = ?,
                check_out_date = ?,
                price = ?
            WHERE booking_id = ?
            AND status IN ('pending', 'confirmed')
            AND check_in_date >= CURRENT_DATE
        `, [

            // Supply the updated reservation details.
            booking.customer_name,
            booking.customer_email,
            booking.customer_phone,
            booking.check_in_date,
            booking.check_out_date,
            price,
            bookingId

        ]);

        // Commit the transaction after executing the update.
        await connection.commit();

        // Return true if the update affected a booking record.
        return result.affectedRows > 0;

    } catch (error) {

        // Roll back uncommitted changes if the update fails.
        await connection.rollback();

        // Pass the error back to the controller.
        throw error;

    } finally {

        // Release the database connection back to the connection pool.
        connection.release();
    }
}


// ==========================================
// CANCEL BOOKING
// ==========================================

// Cancel an existing reservation without deleting its database record.
// This preserves the reservation history for future reference.
export async function cancelBooking(bookingId) {

    // Change the booking status to cancelled.
    // Only pending and confirmed reservations can be cancelled.
    const [result] = await db.execute(`
        UPDATE bookings
        SET status = 'cancelled'
        WHERE booking_id = ?
        AND status IN ('pending', 'confirmed')
    `, [bookingId]);

    // Return true if the cancellation affected a booking record,
    // otherwise return false.
    return result.affectedRows > 0;
}


// ==========================================
// UPDATE BOOKING STATUS
// ==========================================

// Update the status of an existing reservation according
// to the permitted booking status transitions.
export async function updateBookingStatus(
    bookingId,
    status
) {

    // Define the permitted previous statuses for each requested status.
    //
    // Pending bookings can become confirmed or cancelled.
    // Confirmed bookings can become cancelled or completed.
    // Cancelled and completed bookings cannot transition further.
    const transitions = {
        confirmed: ["pending"],
        cancelled: ["pending", "confirmed"],
        completed: ["confirmed"]
    };

    // Retrieve the permitted previous statuses
    // for the requested new booking status.
    const previousStatuses = transitions[status];

    // Reject unsupported booking status values.
    if (!Array.isArray(previousStatuses)) {
        throw new Error("Invalid booking status.");
    }

    // Generate the required number of SQL placeholders
    // for the permitted previous statuses.
    const placeholders =
        previousStatuses.map(() => "?").join(", ");

    // Construct the UPDATE query.
    // Ensure the reservation's current status permits
    // the requested status transition.
    let sql = `
        UPDATE bookings
        SET status = ?
        WHERE booking_id = ?
        AND status IN (${placeholders})
    `;

    // Allow a reservation to be marked as completed only
    // when its check-out date is today or has already passed.
    if (status === "completed") {
        sql += " AND check_out_date <= CURRENT_DATE";
    }

    // Allow a pending reservation to be confirmed only
    // when its check-in date is today or in the future.
    if (status === "confirmed") {
        sql += " AND check_in_date >= CURRENT_DATE";
    }

    // Execute the parameterized status update query.
    // Include the requested status, booking ID and permitted
    // previous statuses as parameter values.
    const [result] = await db.execute(sql, [

        status,
        bookingId,
        ...previousStatuses

    ]);

    // Return true if the booking status update affected a record.
    return result.affectedRows > 0;
}


// ==========================================
// FIND CUSTOMER BOOKING
// ==========================================

// Retrieve a customer's booking using reference and email

export async function findCustomerBooking(reference, email) {

    // Retrieve reservation information together with the associated
    // room details, hotel name and hotel location.
    // Require both the booking reference and customer email
    // to match the same reservation record.
    const sql = `
        SELECT
            bookings.booking_id,
            bookings.booking_reference,
            bookings.customer_name,
            bookings.price,
            bookings.status,

            DATE_FORMAT(
                bookings.check_in_date, '%Y-%m-%d'
            ) AS check_in_date,

            DATE_FORMAT(
                bookings.check_out_date, '%Y-%m-%d'
            ) AS check_out_date,

            rooms.room_number,
            rooms.room_type,
            hotels.hotel_name,
            hotels.location

        FROM bookings

        INNER JOIN rooms
            ON bookings.room_id = rooms.room_id

        INNER JOIN hotels
            ON rooms.hotel_id = hotels.hotel_id

        WHERE bookings.booking_reference = ?
        AND bookings.customer_email = ?

        LIMIT 1
    `;

    // Execute the parameterized query using the booking reference
    // and email address supplied by the customer.
    const [rows] = await db.execute(sql, [
        reference,
        email
    ]);

    // Return the matching reservation or null if no booking is found.
    return rows[0] || null;
}


// ==========================================
// GET BOOKINGS BY CUSTOMER ID
// ==========================================

// Retrieve all reservations associated with a specific customer account.
// Used to display the customer's reservation history
// within their personal dashboard.
export async function getBookingsByCustomerId(customerId) {

    // Reuse the common booking SELECT query.
    // Restrict the results to reservations belonging to the supplied
    // customer ID and display newer booking records first.
    const sql = bookingSelect + `
        WHERE bookings.customer_id = ?
        ORDER BY bookings.booking_id DESC
    `;

    // Execute the parameterized query using the customer's unique ID.
    const [rows] = await db.execute(sql, [
        customerId
    ]);

    // Return all reservations associated with the customer account.
    return rows;
}