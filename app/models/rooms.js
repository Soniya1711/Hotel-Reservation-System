/*
 * ROOM MODEL
 * Handles database operations related to hotel rooms.
 * Provides functions for retrieving, searching, filtering,
 * adding, updating and deleting room records.
 * Also retrieves hotel information for room management forms.
 */

// Import the MySQL database connection pool.
import db from "../db.js";


// ==========================================
// GET ALL ROOMS WITH SEARCH AND FILTERS
// ==========================================

// Retrieve room records with optional hotel, search
// and filter parameters.
export default async function getRooms(
    hotelId = null,
    filters = {}
) {

    // Select room information and the associated hotel name.
    // Use SQL aliases to match the property names used by
    // the room controllers and views.
    // WHERE 1 = 1 allows additional filter conditions
    // to be appended dynamically using AND.
    let sql = `
        SELECT
            rooms.*,
            rooms.room_price AS price_per_night,
            rooms.is_available AS availability,
            hotels.hotel_name
        FROM rooms
        INNER JOIN hotels
            ON rooms.hotel_id = hotels.hotel_id
        WHERE 1 = 1
    `;

    // Store parameter values for the SQL query.
    // Parameterized queries help prevent SQL injection.
    const values = [];


    // Filter rooms by hotel
    // Restrict the results to rooms belonging to the selected hotel.
    if (hotelId) {

        sql += " AND rooms.hotel_id = ?";

        values.push(hotelId);
    }


    // Search by hotel name, room number or room type
    if (filters.search) {

        // Match the search term against any of the three fields.
        sql += `
            AND (
                hotels.hotel_name LIKE ?
                OR rooms.room_number LIKE ?
                OR rooms.room_type LIKE ?
            )
        `;

        // Add wildcard characters to allow partial text matching.
        const search = `%${filters.search}%`;

        // Supply the search value for each SQL placeholder.
        values.push(search, search, search);
    }


    // Filter by room type
    // Retrieve only rooms matching the selected room type.
    if (filters.roomType) {

        sql += " AND rooms.room_type = ?";

        values.push(filters.roomType);
    }


    // Filter by maximum price
    // Retrieve rooms whose nightly price does not exceed
    // the customer's specified maximum price.
    if (filters.maxPrice) {

        sql += " AND rooms.room_price <= ?";

        values.push(Number(filters.maxPrice));
    }


    // Filter by guest capacity
    // Retrieve rooms that can accommodate at least
    // the specified number of guests.
    if (filters.capacity) {

        sql += " AND rooms.capacity >= ?";

        values.push(Number(filters.capacity));
    }


    // Filter by availability
    // Accept "1" for available rooms and "0" for unavailable rooms.
    if (
        filters.availability === "1" ||
        filters.availability === "0"
    ) {

        sql += " AND rooms.is_available = ?";

        // Convert the selected availability status into a numeric value.
        values.push(Number(filters.availability));
    }


    // Sort rooms
    // Arrange room records in ascending order by their unique room IDs.
    sql += " ORDER BY rooms.room_id ASC";


    // Execute query
    // Execute the dynamically constructed SQL query
    // using the collected parameter values.
    const [rows] = await db.execute(sql, values);

    // Return all room records matching the selected search and filters.
    return rows;
}


// ==========================================
// GET A SINGLE ROOM BY ID
// ==========================================

// Retrieve a specific room using its unique room ID.
// This function is used when accessing an individual room
// for booking or management purposes.
export async function getRoomById(roomId) {

    // Join the rooms and hotels tables to retrieve
    // the room information together with its associated hotel name.
    const sql = `
        SELECT
            rooms.*,
            rooms.room_price AS price_per_night,
            rooms.is_available AS availability,
            hotels.hotel_name
        FROM rooms
        INNER JOIN hotels
            ON rooms.hotel_id = hotels.hotel_id
        WHERE rooms.room_id = ?
    `;

    // Execute the parameterized query using the supplied room ID.
    const [rows] = await db.execute(sql, [roomId]);

    // Return the matching room record.
    // Returns undefined if no matching room exists.
    return rows[0];
}


// ==========================================
// ADD A NEW ROOM
// ==========================================

// Insert a new room record into the database
// using the room information supplied by the controller.
export async function addRoom(room) {

    // Define the SQL INSERT statement for creating a room record.
    // Use placeholders for all submitted room values.
    const sql = `
        INSERT INTO rooms (
            hotel_id,
            room_number,
            room_type,
            room_price,
            capacity,
            is_available,
            image_path
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    // Execute the INSERT query using the supplied room information.
    // The order of the values must match the SQL column order.
    const [result] = await db.execute(sql, [

        room.hotel_id,
        room.room_number,
        room.room_type,
        room.price_per_night,
        room.capacity,
        room.availability,
        room.image_path

    ]);

    // Return the automatically generated ID of the newly created room.
    return result.insertId;
}


// ==========================================
// UPDATE AN EXISTING ROOM
// ==========================================

// Update the information of an existing room
// identified by its unique room ID.
export async function updateRoom(roomId, room) {

    // Define the SQL UPDATE statement for modifying room information.
    // The WHERE condition restricts the update to the selected room.
    const sql = `
        UPDATE rooms
        SET
            hotel_id = ?,
            room_number = ?,
            room_type = ?,
            room_price = ?,
            capacity = ?,
            is_available = ?,
            image_path = ?
        WHERE room_id = ?
    `;

    // Execute the UPDATE query using the updated room information.
    // Supply the room ID as the final parameter to identify
    // which database record should be modified.
    const [result] = await db.execute(sql, [

        room.hotel_id,
        room.room_number,
        room.room_type,
        room.price_per_night,
        room.capacity,
        room.availability,
        room.image_path,
        roomId

    ]);

    // Return the database result containing information
    // about the update operation, including affected rows.
    return result;
}


// ==========================================
// DELETE A ROOM
// ==========================================

// Remove an existing room record from the database
// using its unique room ID.
export async function deleteRoom(roomId) {

    // Define the SQL DELETE statement.
    // The WHERE condition ensures that only the specified room
    // is targeted for deletion.
    const sql = `
        DELETE FROM rooms
        WHERE room_id = ?
    `;

    // Execute the parameterized DELETE query.
    const [result] = await db.execute(sql, [roomId]);

    // Return the database result so the controller can
    // determine whether a room record was deleted.
    return result;
}


// ==========================================
// GET HOTELS FOR THE DROPDOWN
// ==========================================

// Retrieve hotel information for the hotel selection dropdown
// used in the Add Room and Edit Room forms.
export async function getHotelOptions() {

    // Select only the hotel ID and hotel name required
    // for generating dropdown options.
    // Sort hotel names alphabetically for easier selection.
    const sql = `
        SELECT
            hotel_id,
            hotel_name
        FROM hotels
        ORDER BY hotel_name ASC
    `;

    // Execute the query to retrieve the hotel records.
    const [rows] = await db.execute(sql);

    // Return the list of hotels for the room management forms.
    return rows;
}