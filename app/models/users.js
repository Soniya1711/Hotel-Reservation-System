
import db from "../db.js";

// Find a user account from the database by their username
export async function getUserByUsername(username) {

    // Select the user's details required for authentication and access control
    const [users] = await db.execute(
        `SELECT UserID, FullName, Username,
                PasswordHash, Role, IsActive
         FROM users
         WHERE Username = ?
         LIMIT 1`,
        [username]
    );

    // Return the first matching user, or undefined if no user is found
    return users[0];
}

// Create a new user account in the database
export async function createUser(user) {

    // Insert the new user's information using parameterized values
    const [result] = await db.execute(
        `INSERT INTO users
         (FullName, Username, PasswordHash, Role, IsActive)
         VALUES (?, ?, ?, ?, ?)`,
        [
            user.fullName,
            user.username,
            user.passwordHash,
            user.role,
            true
        ]
    );

    // Return the automatically generated ID of the newly created user.
    return result.insertId;
}
