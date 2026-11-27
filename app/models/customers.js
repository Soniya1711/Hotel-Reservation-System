/*
 * CUSTOMER MODEL
 * Handles database operations related to customer accounts.
 * Provides functions for retrieving customer information
 * by email address or customer ID and registering new customers.
 */

// Import the shared MySQL database connection.
import db from "../db.js";


// ==========================================
// GET CUSTOMER BY EMAIL
// ==========================================

// Find a customer by email address

export async function getCustomerByEmail(email) {

    // Retrieve the customer record matching the supplied email address.
    // LIMIT 1 ensures that only one matching record is returned.
    const sql = `
        SELECT *
        FROM customers
        WHERE email = ?
        LIMIT 1
    `;

    // Execute the parameterized query to help prevent SQL injection.
    const [rows] = await db.execute(sql, [email]);

    // Return the matching customer record or null if no customer is found.
    return rows[0] || null;
}


// ==========================================
// GET CUSTOMER BY ID
// ==========================================

// Find a customer by ID

export async function getCustomerById(customerId) {

    // Retrieve the customer's personal information, account status
    // and account creation and modification dates.
    // Exclude the password hash to avoid exposing sensitive information.
    const sql = `
        SELECT
            customer_id,
            full_name,
            email,
            phone,
            is_active,
            created_at,
            updated_at
        FROM customers
        WHERE customer_id = ?
        LIMIT 1
    `;

    // Execute the query using the customer's unique ID.
    const [rows] = await db.execute(sql, [customerId]);

    // Return the matching customer record or null if no customer is found.
    return rows[0] || null;
}


// ==========================================
// REGISTER A NEW CUSTOMER
// ==========================================

// Register a new customer

export async function createCustomer(customer) {

    // Define the SQL INSERT statement for creating a customer account.
    // Store the supplied password hash instead of a plaintext password.
    const sql = `
        INSERT INTO customers (
            full_name,
            email,
            phone,
            password_hash
        )
        VALUES (?, ?, ?, ?)
    `;

    // Execute the INSERT query using the supplied customer information.
    // The parameter values must follow the same order as the SQL columns.
    const [result] = await db.execute(sql, [

        customer.full_name,
        customer.email,
        customer.phone,
        customer.password_hash

    ]);

    // Return the automatically generated ID of the newly registered customer.
    return result.insertId;
}