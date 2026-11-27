// Import the functions required to retrieve users, verify passwords and create sessions
import { getUserByUsername } from "../models/users.js";
import { verifyPassword } from "../utils/password.js";
import { createSession } from "../models/sessions.js";

// Import the shared page renderer and login view
import render from "../render.js";
import loginView from "../views/login.js";

// Handle requests related to the user login process
export default async function loginController(request) {

    // Display the login page when the user visits the login route
    if (request.method === "GET") {
        const response = render(() => loginView());

        // Prevent the browser from storing the login page in its cache
        response.headers.set("Cache-Control", "no-store");
        return response;
    }

    // Process the submitted login form
    if (request.method === "POST") {
        try {
            // Extract the submitted form data from the request
            const formData = await request.formData();

            // Retrieve the username and remove any surrounding whitespace
            const username = formData.get("username")?.trim();

            // Retrieve the submitted password without modifying it
            const password = formData.get("password");

            // Validate that both fields contain non-empty string values
            if (
                typeof username !== "string" ||
                typeof password !== "string" ||
                !username ||
                !password
            ) {
                // Display an error message if either field is missing or invalid
                const response = render(() =>
                    loginView("Please enter your username and password.")
                );

                // Return the login page with a 400 Bad Request status
                return new Response(response.body, {
                    status: 400,
                    headers: {
                        "Content-Type": "text/html",
                        "Cache-Control": "no-store"
                    }
                });
            }

            // Find the user account in the database using the submitted username
            const user = await getUserByUsername(username);

            // Check username, account status and password
            if (
                !user ||
                !user.IsActive ||
                !(await verifyPassword(password, user.PasswordHash))
            ) {
                // Display a general error message without revealing which detail was incorrect
                const response = render(() =>
                    loginView("Invalid username or password.")
                );

                // Return the login page with a 401 Unauthorized status
                return new Response(response.body, {
                    status: 401,
                    headers: {
                        "Content-Type": "text/html",
                        "Cache-Control": "no-store"
                    }
                });
            }

            // Generate 32 cryptographically secure random bytes for the session token
            const randomBytes = crypto.getRandomValues(
                new Uint8Array(32)
            );

            // Convert the random bytes into a hexadecimal session token
            const token = Array.from(randomBytes)
                .map(byte => byte.toString(16).padStart(2, "0"))
                .join("");

            // Session expires after 8 hours
            const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);

            // Store the hashed token in MySQL using the user's ID and session token
            await createSession(user.UserID, token, expiresAt);

            // Set the session cookieCheck whether the current request uses HTTPS
            const secure = new URL(request.url).protocol === "https:";

            // Create a session cookie with security settings and an eight-hour lifetime
            const cookie = [
                `session=${token}`,
                "HttpOnly",
                "SameSite=Lax",
                "Path=/",
                "Max-Age=28800",
                ...(secure ? ["Secure"] : [])
            ].join("; ");

            // Redirect the authenticated user to the homepage and store the session cookie
            return new Response(null, {
                status: 303,
                headers: {
                    "Location": "/admin/dashboard",
                    "Set-Cookie": cookie,
                    "Cache-Control": "no-store"
                }
            });

        } catch (error) {

            // Log unexpected errors that occur during the login process
            console.error("Login error:", error);

            // Return a server error without exposing internal details to the user
            return new Response("Unable to process login.", {
                status: 500
            });
        }
    }

    // Reject requests that use HTTP methods other than GET or POST
    return new Response("Method Not Allowed", {
        status: 405
    });
}
