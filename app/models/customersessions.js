import db from "../db.js";


// Hash the session token before storing it

export async function hashSessionToken(token) {

    const data = new TextEncoder().encode(token);

    const hash = await crypto.subtle.digest(
        "SHA-256",
        data
    );

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}


// Create a customer session

export async function createCustomerSession(
    customerId,
    token
) {

    const tokenHash = await hashSessionToken(token);

    const sql = `
        INSERT INTO customer_sessions (
            customer_id,
            token_hash,
            expires_at
        )
        VALUES (
            ?,
            ?,
            DATE_ADD(UTC_TIMESTAMP(), INTERVAL 8 HOUR)
        )
    `;

    await db.execute(sql, [
        customerId,
        tokenHash
    ]);

}


// Retrieve authenticated customer

export async function getCustomerSessionUser(token) {

    const tokenHash = await hashSessionToken(token);

    const sql = `
        SELECT
            customers.customer_id,
            customers.full_name,
            customers.email,
            customers.phone,
            customers.is_active,
            customers.created_at
        FROM customer_sessions
        INNER JOIN customers
            ON customer_sessions.customer_id =
               customers.customer_id
        WHERE customer_sessions.token_hash = ?
        AND customer_sessions.expires_at > UTC_TIMESTAMP()
        AND customers.is_active = 1
        LIMIT 1
    `;

    const [rows] = await db.execute(sql, [
        tokenHash
    ]);

    return rows[0] || null;

}


// Delete a customer session

export async function deleteCustomerSession(token) {

    const tokenHash = await hashSessionToken(token);

    await db.execute(
        `DELETE FROM customer_sessions
         WHERE token_hash = ?`,
        [tokenHash]
    );

}


// Remove expired sessions

export async function deleteExpiredCustomerSessions() {

    await db.execute(`
        DELETE FROM customer_sessions
        WHERE expires_at <= UTC_TIMESTAMP()
    `);

}