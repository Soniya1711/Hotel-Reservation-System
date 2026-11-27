/*
 * CUSTOMER LOGOUT CONTROLLER
 * Handles requests for signing customers out of their accounts.
 * Validates the request method and origin, removes the customer
 * session from the database and clears the authentication cookie.
 * Redirects the customer to the homepage after successful logout.
 */

// Import the model function responsible for deleting customer sessions.
import {
    deleteCustomerSession
} from "../models/customersessions.js";

// Import customer session token and cookie management utilities.
import {
    getCustomerSessionToken,
    clearCustomerCookie
} from "../utils/customerauth.js";

// Import the request origin validation utility.
import {
    validOrigin
} from "../utils/booking.js";


// Handle customer logout requests.
export default async function customerLogoutController(request) {

    try {

        // ==========================================
        // VALIDATE REQUEST METHOD
        // ==========================================

        // Allow only POST requests because logging out
        // modifies the customer's authentication session.
        if (request.method !== "POST") {

            return new Response("Method Not Allowed", {

                status: 405,

                // Inform the client that only POST requests are supported.
                headers: {
                    "Allow": "POST"
                }

            });

        }


        // ==========================================
        // VALIDATE REQUEST ORIGIN
        // ==========================================

        // Validate the request origin to help protect against
        // cross-site request forgery (CSRF).
        if (!validOrigin(request)) {

            return new Response("Forbidden", {
                status: 403
            });

        }


        // ==========================================
        // RETRIEVE CUSTOMER SESSION TOKEN
        // ==========================================

        // Extract the customer session token from the request cookie.
        const token =
            getCustomerSessionToken(request);


        // ==========================================
        // DELETE CUSTOMER SESSION
        // ==========================================

        // Remove the customer's session from the database
        // if a session token is present.
        // This invalidates the existing authentication session.
        if (token) {

            await deleteCustomerSession(token);

        }


        // ==========================================
        // CLEAR COOKIE AND REDIRECT
        // ==========================================

        // Return a redirect response after processing the logout.
        return new Response(null, {

            // HTTP status 303 instructs the browser to follow
            // the redirect using a GET request.
            status: 303,

            headers: {

                // Redirect the customer to the public homepage.
                "Location": "/",

                // Clear the customer authentication cookie
                // from the browser using the shared cookie utility.
                "Set-Cookie": clearCustomerCookie(request),

                // Prevent browsers and intermediary caches
                // from storing the logout response.
                "Cache-Control": "no-store"

            }

        });


    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected logout errors to the server console
        // for debugging and troubleshooting.
        console.error("Customer logout error:", error);

        // Return a generic internal server error response
        // without exposing sensitive implementation details.
        return new Response("Unable to sign out.", {
            status: 500
        });

    }

}