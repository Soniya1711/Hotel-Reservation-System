// Import the function used to delete a user's session from the database
import { deleteSession } from "../models/sessions.js";
// Import the shared page renderer and logout confirmation view
import render from "../render.js";
import logoutView from "../views/logout.js";


// Handle requests related to the user logout process
export default async function logoutController(request) {

    // Display the logout confirmation page when the user visits the logout route
    if (request.method === "GET") {
        const response = render(() => logoutView());

        // Prevent the browser from storing the logout page in its cache
        response.headers.set("Cache-Control", "no-store");
        return response;
    }

    // Process logout request when the user submits the confirmation form
    if (request.method === "POST") {

        // Retrieve the cookies sent with the request
        const cookieHeader = request.headers.get("cookie") || "";

        // Find the session cookie containing the user's authentication token
        const sessionCookie = cookieHeader
            .split(";")
            .map(cookie => cookie.trim())
            .find(cookie => cookie.startsWith("session="));


        // Delete the user's session from the database if a session cookie exists
        if (sessionCookie) {
            const token = sessionCookie.substring("session=".length);

            if (token) {
                await deleteSession(token);
            }
        }

        // Check whether the current request uses HTTPS
        const secure = new URL(request.url).protocol === "https:";

        // Create a cookie header that expires the existing session cookie
        const clearCookie = [
            "session=",
            "HttpOnly",
            "SameSite=Lax",
            "Path=/",
            "Max-Age=0",
            ...(secure ? ["Secure"] : [])
        ].join("; ");

        // Redirect the user to the login page and clear the session cookie
        return new Response(null, {
            status: 303,
            headers: {
                "Location": "/login",
                "Set-Cookie": clearCookie,
                "Cache-Control": "no-store"
            }
        });
    }

    // Reject requests that use HTTP methods other than GET or POST
    return new Response("Method Not Allowed", {
        status: 405
    });
}
