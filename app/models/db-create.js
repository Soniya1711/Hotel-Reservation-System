// Import the MySQL library with Promise support
import mysql from "mysql2/promise";

// Establish a connection to the MySQL server
const connection = await mysql.createConnection({
    host: "localhost",    // MySQL server address
    user: "root",          // MySQL database username
    password: "Sa@78424"    // MySQL database password
});

try {
    // Create the hotel management database if it does not already exist
    await connection.query(
        `CREATE DATABASE IF NOT EXISTS hotels_management`
    );

    // Select the hotel management database for further operations
    await connection.query(`
        USE hotels_management
    `);

    // Create the hotels table to store hotel information
    await connection.query(`
        CREATE TABLE IF NOT EXISTS hotels (

            -- Automatically generate a unique ID for each hotel
            hotel_id INT AUTO_INCREMENT PRIMARY KEY,

            -- Store the hotel name (maximum 100 characters)
            hotel_name VARCHAR(100) NOT NULL,

            -- Store the hotel location (maximum 150 characters)
            location VARCHAR(150) NOT NULL,

            -- Store the hotel's star rating
            star_rating INT NOT NULL,

            -- Store room availability (TRUE by default)
            available_rooms BOOLEAN DEFAULT TRUE,

            -- Store the date when rooms are available
            available_date DATE
        )
    `);

    // Display a success message after database creation
    console.log("Hotel Management database created successfully!");

} catch (error) {

    // Display an error message if database creation fails
    console.error("Database creation failed:", error.message);

} finally {

    // Close the MySQL connection after completing the operations
    await connection.end();
}
