// Import the function used to retrieve a user from a stored session
import { getSessionUser } from "../models/sessions.js";

// Get the currently logged-in user
export async function getAuthenticatedUser(request) {

     // Get the cookie header from the incoming HTTP request
    // Use an empty string if no cookies are provided
    const cookieHeader = request.headers.get("cookie") || "";

    // Find the session cookie from the list of cookies
    const sessionCookie = cookieHeader
        .split(";")
        .map(cookie => cookie.trim())
        .find(cookie => cookie.startsWith("session="));

    // Return null if the request does not contain a session cookie
    if (!sessionCookie) {
        return null;
    }

    // Extract the session token from the session cookie
    const token = sessionCookie.substring("session=".length);

    // Return null if the session token is empty
    if (!token) {
        return null;
    }

    try {
        
        // Verify the session token against the MySQL database
        // and retrieve the associated user information
        const user = await getSessionUser(token);

        // Return the authenticated user or null if the session is invalid
        return user || null;

    } catch (error) {

        // Log any errors that occur during session verification
        console.error("Session verification error:", error);
        // Return null if session verification fails
        return null;
    }
}

// Check whether the user has permission
export function hasManagementAccess(user) {

    // Grant management access only to Admin and Staff roles
    return user &&
        (user.Role === "Admin" || user.Role === "Staff");
}