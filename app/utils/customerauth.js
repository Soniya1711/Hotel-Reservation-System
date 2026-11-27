/*
 * CUSTOMER AUTHENTICATION UTILITY
 * Handles customer session authentication, secure session token
 * generation and session cookie management.
 * Provides reusable functions for identifying authenticated customers
 * and managing customer login and logout sessions.
 */

// Import the model function used to retrieve customer
// information associated with a valid session token.
import {
    getCustomerSessionUser
} from "../models/customersessions.js";


// Retrieve customer session cookie

export function getCustomerSessionToken(request) {

    // Retrieve the cookie header from the incoming HTTP request.
    // Use an empty string if no cookies are present.
    const cookies = request.headers.get("cookie") || "";

    // Separate individual cookies, remove surrounding whitespace
    // and locate the customer session cookie.
    const sessionCookie = cookies
        .split(";")
        .map(cookie => cookie.trim())
        .find(cookie =>
            cookie.startsWith("customer_session=")
        );

    // Return null if the customer session cookie does not exist.
    if (!sessionCookie) {

        return null;

    }

    // Extract the session token by removing the cookie name.
    const token = sessionCookie.slice(
        "customer_session=".length
    );

    // Validate that the session token contains exactly
    // 64 lowercase hexadecimal characters.
    // Reject tokens that do not match the expected format.
    if (!/^[a-f0-9]{64}$/.test(token)) {

        return null;

    }

    // Return the extracted and format-validated session token.
    return token;

}


// Retrieve authenticated customer

export async function getAuthenticatedCustomer(request) {

    // Extract the customer session token from the incoming request.
    const token = getCustomerSessionToken(request);

    // Return null if no validly formatted session token is available.
    if (!token) {

        return null;

    }

    try {

        // Retrieve the customer associated with the session token
        // using the customer session model.
        return await getCustomerSessionUser(token);

    } catch (error) {

        // Log authentication errors for debugging purposes.
        console.error(
            "Customer authentication error:",
            error
        );

        // Return null when customer authentication fails.
        return null;

    }

}


// Generate a secure random session token

export function generateCustomerSessionToken() {

    // Generate 32 cryptographically secure random bytes.
    const bytes = crypto.getRandomValues(
        new Uint8Array(32)
    );

    // Convert each byte into a two-character hexadecimal value
    // and combine them into a 64-character session token.
    return Array.from(bytes)
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");

}


// Create customer session cookie

export function createCustomerCookie(request, token) {

    // Add the Secure attribute when the request uses HTTPS.
    // Allow cookies without this attribute during local HTTP development.
    const secure =
        new URL(request.url).protocol === "https:"
            ? "; Secure"
            : "";

    /*
     * Customer session cookie attributes:
     *
     * HttpOnly: Prevents client-side JavaScript from accessing the cookie.
     * SameSite=Lax: Helps protect against cross-site request forgery.
     * Path=/: Makes the cookie available throughout the application.
     * Max-Age=28800: Sets the cookie lifetime to 8 hours.
     * Secure: Restricts cookie transmission to HTTPS when enabled.
     */

    // Return the session cookie string to be included
    // in the HTTP response's Set-Cookie header.
    return `customer_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800${secure}`;

}


// Remove customer session cookie

export function clearCustomerCookie(request) {

    // Apply the Secure attribute when the request uses HTTPS.
    const secure =
        new URL(request.url).protocol === "https:"
            ? "; Secure"
            : "";

    // Return an empty customer session cookie with Max-Age set to zero.
    // This instructs the browser to remove the existing session cookie
    // when the customer logs out.
    return `customer_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;

}