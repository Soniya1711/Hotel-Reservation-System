/*
 * HOTEL MODEL
 * Handles database operations related to hotels.
 * Provides functions for retrieving, searching, filtering,
 * adding, updating and deleting hotel records.
 * Also checks for duplicate hotels before adding or updating records.
 */

// Import the shared MySQL database connection
import db from "../db.js";


// ==========================================
// GET ALL HOTELS WITH SEARCH AND FILTERS
// ==========================================

// Retrieve hotels from the database using the selected filters
export default async function getHotels(filters = {}) {

    // Start with a query that selects all hotel records
    let sql = "SELECT * FROM hotels";

    // Store the search conditions and their corresponding values
    // Parameterized queries help prevent SQL injection.
    const conditions = [];
    const values = [];

    // Search by hotel name or location
    if (filters.search && filters.search.trim()) {

        // Match the search term against either the hotel name or location
        conditions.push(
            "(hotel_name LIKE ? OR location LIKE ?)"
        );

        // Add wildcard characters to find partial matches
        values.push(
            `%${filters.search.trim()}%`,
            `%${filters.search.trim()}%`
        );
    }

    // Filter by star rating
    if (filters.starRating) {

        // Add a condition to match the selected star rating
        conditions.push("star_rating = ?");

        // Convert the selected rating into a number
        values.push(Number(filters.starRating));
    }

    // Filter by room availability
    if (filters.availability === "available") {

        // Include only hotels where room availability is TRUE
        conditions.push("available_rooms = 1");

    }

    // Show only hotels that have no available rooms
    else if (filters.availability === "unavailable") {

        // Include only hotels where room availability is FALSE
        conditions.push("available_rooms = 0");
    }

    // Add WHERE only when filters exist
    if (conditions.length > 0) {

        // Combine multiple filter conditions using AND
        sql += " WHERE " + conditions.join(" AND ");
    }

    // Execute the SQL query and retrieve the matching hotel records
    const [hotels] = await db.execute(sql, values);

    // Return the retrieved hotel information
    return hotels;
}


// ==========================================
// ADD A NEW HOTEL
// ==========================================

// Add a new hotel record to the database
export async function addHotel(hotel) {

    // Insert the hotel information into the hotels table
    // Use SQL placeholders to safely pass the submitted hotel values.
    await db.execute(
        `INSERT INTO hotels
        (hotel_name, location, star_rating, available_rooms, available_date, image_path)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            // Pass the hotel details as parameter values
            // The order of the values must match the SQL column order.
            hotel.hotel_name,
            hotel.location,
            hotel.star_rating,
            hotel.available_rooms,
            hotel.available_date,
            hotel.image_path
        ]
    );
}


// ==========================================
// GET A SINGLE HOTEL BY ID
// ==========================================

// Retrieve one hotel using its unique ID
export async function getHotelById(hotelId) {

    // Search the database for the hotel with the specified ID
    const [hotels] = await db.execute(
        "SELECT * FROM hotels WHERE hotel_id = ?",
        [hotelId]
    );

    // Return the first matching hotel record
    // This will be undefined if no hotel is found

    // Log the retrieved hotel information for debugging purposes.
    console.log("Hotel from database:", hotels[0]);

    return hotels[0];
}


// ==========================================
// UPDATE AN EXISTING HOTEL
// ==========================================

// Update an existing hotel's information
export async function updateHotel(hotelId, hotel) {

    // Update the hotel details where the hotel ID matches
    // The WHERE condition restricts the update to the selected hotel.
    await db.execute(
        `UPDATE hotels
         SET hotel_name = ?,
             location = ?,
             star_rating = ?,
             available_rooms = ?,
             available_date = ?,
             image_path = ?
         WHERE hotel_id = ?`,
        [
            // Pass the updated hotel information as parameter values
            hotel.hotel_name,
            hotel.location, 
            hotel.star_rating, 
            hotel.available_rooms, 
            hotel.available_date, 
            hotel.image_path,

            // Identify the specific hotel record to update.
            hotelId
        ]
    );
}


// ==========================================
// DELETE A HOTEL
// ==========================================

// Delete a hotel record using its unique ID
export async function deleteHotel(hotelId) {

    // Remove the selected hotel from the database
    // Use a parameterized query to identify the hotel to delete.
    await db.execute(
        "DELETE FROM hotels WHERE hotel_id = ?",
        [hotelId]
    );
}


// ==========================================
// CHECK WHETHER A HOTEL ALREADY EXISTS
// ==========================================

// Check whether a hotel with the same name and location
// already exists in the database.
//
// Parameters:
// hotelName: The name of the hotel being added or updated.
// location: The location of the hotel.
// excludedHotelId: An optional hotel ID to exclude during editing.
//
// Returns true if a matching hotel exists, otherwise false.
export async function hotelExists(
    hotelName,
    location,
    excludedHotelId = null
) {

    // Search for an existing hotel with the same name and location.
    // LOWER makes the comparison case-insensitive.
    // TRIM removes leading and trailing spaces before comparison.
    let sql = `
        SELECT hotel_id
        FROM hotels
        WHERE LOWER(TRIM(hotel_name)) = LOWER(TRIM(?))
        AND LOWER(TRIM(location)) = LOWER(TRIM(?))
    `;

    // Store the hotel name and location as SQL parameter values.
    const values = [
        hotelName,
        location
    ];

    // Exclude the current hotel when editing

    // Prevent an existing hotel from being identified as a duplicate
    // of itself when its information is being updated.
    if (excludedHotelId !== null) {

        sql += " AND hotel_id != ?";

        values.push(excludedHotelId);

    }

    // Limit the query to one matching record because only
    // the existence of a duplicate hotel needs to be determined.
    sql += " LIMIT 1";

    // Execute the duplicate hotel check using the supplied parameters.
    const [rows] = await db.execute(sql, values);

    // Return true if a matching hotel exists.
    // Return false if no matching hotel is found.
    return rows.length > 0;

}