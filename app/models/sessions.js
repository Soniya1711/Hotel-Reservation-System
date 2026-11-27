// Import the shared MySQL database connection
import db from "../db.js";

// Hash the session token using the SHA-256 cryptographic algorithm
// This ensures that the original session token is not stored in the database
async function hashToken(token) {

     // Convert the session token into encoded bytes
    const data = new TextEncoder().encode(token);

    // Generate a SHA-256 hash of the encoded token
    const hash = await crypto.subtle.digest("SHA-256", data);

    // Convert the hash bytes into a hexadecimal string
    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Create and store a new user session in the database
export async function createSession(userId, token, expiresAt) {

    // Hash the session token before storing it
    const tokenHash = await hashToken(token);

    // Insert the user ID, hashed token and expiration date into the sessions table
    await db.execute(
        `INSERT INTO sessions (UserID, TokenHash, ExpiresAt)
         VALUES (?, ?, ?)`,
        [userId, tokenHash, expiresAt]
    );
}

// Find a valid session and its user
export async function getSessionUser(token) {

    // Hash the provided token to compare it with the stored token hash
    const tokenHash = await hashToken(token);

    // Retrieve the user information by matching the session token hash
    const [rows] = await db.execute(
        `SELECT users.UserID, users.FullName,
                users.Username, users.Role
         FROM sessions
         JOIN users ON sessions.UserID = users.UserID
         WHERE sessions.TokenHash = ?
           AND sessions.ExpiresAt > NOW()
           AND users.IsActive = TRUE`,
        [tokenHash]
    );

    // Return the matching user record or null if no valid session exists
    return rows[0] || null;
}

// Delete an existing user session during logout
export async function deleteSession(token) {

    // Hash the session token to identify the corresponding database recor
    const tokenHash = await hashToken(token);

    // Remove the matching session from the database
    await db.execute(
        "DELETE FROM sessions WHERE TokenHash = ?",
        [tokenHash]
    );
}
