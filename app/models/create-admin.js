// Import the database connection and password hashing function
import db from "../db.js";
import { hashPassword } from "../utils/password.js";

// Ask the user to enter the administrator account details
const username = prompt("Enter Admin username:");
const fullName = prompt("Enter Admin full name:");
const password = prompt("Enter Admin password:");

// Check that all required fields have been completed
if (!username?.trim() || !fullName?.trim() || !password) {
    console.log("All fields are required.");

    // Stop the program if any required information is missing
    Deno.exit(1);
}

// Make sure the administrator password is at least 12 characters long
if (password.length < 12) {
    console.log("Password must contain at least 12 characters.");
    Deno.exit(1);
}

try {
    // Check whether the username already exists in the database
    const [existing] = await db.execute(
        "SELECT UserID FROM users WHERE Username = ?",
        [username.trim()]
    );

    // Prevent creating another account with the same username
    if (existing.length > 0) {
        console.log("This username already exists.");
        Deno.exit(1);
    }

    // Hash the password before storing it for security
    // This prevents the original password from being stored as plain text
    const passwordHash = await hashPassword(password);

    // Create the administrator account in the users table
    // The account is assigned the Admin role and activated by default
    await db.execute(
        `INSERT INTO users
        (FullName, Username, PasswordHash, Role, IsActive)
        VALUES (?, ?, ?, 'Admin', TRUE)`,
        [fullName.trim(), username.trim(), passwordHash]
    );

    // Confirm that the administrator account was created successfully
    console.log("Admin account created successfully!");
}

// Handle errors that occur during administrator account creation
catch (error) {
    console.error("Could not create Admin account:", error.message);
}

// Close the database connection after the operation finishes
finally {
    await db.end();
}
