/*
 * DASHBOARD MODEL
 * Retrieves statistical information from the database
 * for the Admin and Staff management dashboard.
 * Provides hotel totals, room availability, booking status
 * statistics and the five most recent reservations.
 */

// Import the shared MySQL database connection.
import db from "../db.js";


// Retrieve dashboard statistics
export default async function getDashboardStatistics() {

    // ==========================================
    // HOTEL STATISTICS
    // ==========================================

    // Count the total number of hotels registered in the database.
    const [hotelRows] = await db.execute(`
        SELECT COUNT(*) AS total
        FROM hotels
    `);


    // ==========================================
    // ROOM STATISTICS
    // ==========================================

    // Count the total number of rooms and calculate the number
    // of available and unavailable rooms using conditional counting.
    // An availability value of 1 represents an available room,
    // while a value of 0 represents an unavailable room.
    const [roomRows] = await db.execute(`
        SELECT
            COUNT(*) AS total,
            COUNT(CASE WHEN is_available = 1 THEN 1 END)
                AS available,
            COUNT(CASE WHEN is_available = 0 THEN 1 END)
                AS unavailable
        FROM rooms
    `);


    // ==========================================
    // BOOKING STATISTICS
    // ==========================================

    // Count the total number of reservations and calculate
    // individual totals for each supported booking status.
    const [bookingRows] = await db.execute(`
        SELECT
            COUNT(*) AS total,
            COUNT(CASE WHEN status = 'pending' THEN 1 END)
                AS pending,
            COUNT(CASE WHEN status = 'confirmed' THEN 1 END)
                AS confirmed,
            COUNT(CASE WHEN status = 'cancelled' THEN 1 END)
                AS cancelled,
            COUNT(CASE WHEN status = 'completed' THEN 1 END)
                AS completed
        FROM bookings
    `);


    // ==========================================
    // RECENT BOOKINGS
    // ==========================================

    // Retrieve the five bookings with the highest booking IDs.
    // Join the bookings, rooms and hotels tables to include
    // the associated room number and hotel name.
    // Format the check-in date using the YYYY-MM-DD format.
    // Sort booking IDs in descending order to display
    // the most recently created booking records first.
    const [recentBookings] = await db.execute(`
        SELECT
            bookings.booking_id,
            bookings.customer_name,
            bookings.price,
            bookings.status,
            DATE_FORMAT(
                bookings.check_in_date,
                '%Y-%m-%d'
            ) AS check_in_date,
            rooms.room_number,
            hotels.hotel_name
        FROM bookings
        INNER JOIN rooms
            ON bookings.room_id = rooms.room_id
        INNER JOIN hotels
            ON rooms.hotel_id = hotels.hotel_id
        ORDER BY bookings.booking_id DESC
        LIMIT 5
    `);


    // ==========================================
    // RETURN DASHBOARD STATISTICS
    // ==========================================

    // Combine all retrieved statistics into a single object.
    // Convert the database count values into JavaScript numbers
    // before returning them to the dashboard controller.
    return {

        // Total number of registered hotels.
        totalHotels: Number(hotelRows[0].total),

        // Total number of registered rooms.
        totalRooms: Number(roomRows[0].total),

        // Number of rooms marked as available.
        availableRooms: Number(roomRows[0].available),

        // Number of rooms marked as unavailable.
        unavailableRooms: Number(roomRows[0].unavailable),

        // Total number of reservations across all booking statuses.
        totalBookings: Number(bookingRows[0].total),

        // Number of reservations awaiting confirmation.
        pendingBookings: Number(bookingRows[0].pending),

        // Number of confirmed reservations.
        confirmedBookings: Number(bookingRows[0].confirmed),

        // Number of cancelled reservations.
        cancelledBookings: Number(bookingRows[0].cancelled),

        // Number of completed reservations.
        completedBookings: Number(bookingRows[0].completed),

        // Recent reservation records displayed in the dashboard table.
        recentBookings
    };
}