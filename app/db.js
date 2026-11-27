/*
 * DATABASE CONNECTION CONFIGURATION
 * Establishes a connection between the application and the MySQL database
 * using the mysql2 library with Promise support.
*/



// Import the MySQL library with Promise-based functionality 
import mysql from "mysql2/promise";
 
/*
 * CREATE DATABASE CONNECTION POOL
 * A connection pool manages multiple database connections,
 * allowing the application to handle several database requests efficiently.
*/

const db = mysql.createPool({

    // MySQL database password
    host: Deno.env.get("DB_HOST"),

    // MySQL database username
    user: Deno.env.get("DB_USER"),

    // MySQL database password
    password: Deno.env.get("DB_PASSWORD"),
    // Name of the database used by the application
    database: Deno.env.get("DB_NAME"),

    // Allow the application to wait when all connections are busy
    waitForConnections: true,

     // Maximum number of simultaneous database connections
    connectionLimit: 10
});

// Export the database connection pool for use in other application modules
export default db;