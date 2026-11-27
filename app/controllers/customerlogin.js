/*
 * CUSTOMER LOGIN CONTROLLER
 * Handles customer authentication and session management.
 * Validates login credentials, verifies passwords and creates
 * authenticated customer sessions.
 * Provides secure redirection and handles unsuccessful login attempts.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the customer login page view.
import customerLoginView
    from "../views/customerlogin.js";

// Import the model function for retrieving customer accounts.
import {
    getCustomerByEmail
} from "../models/customers.js";

// Import password verification and hashing utilities.
import {
    verifyPassword,
    hashPassword
} from "../utils/password.js";

// Import customer session management functions.
import {
    createCustomerSession,
    deleteCustomerSession,
    deleteExpiredCustomerSessions
} from "../models/customersessions.js";

// Import customer authentication, session token
// and cookie management utilities.
import {
    getAuthenticatedCustomer,
    getCustomerSessionToken,
    generateCustomerSessionToken,
    createCustomerCookie
} from "../utils/customerauth.js";

// Import the request origin validation utility.
import {
    validOrigin
} from "../utils/booking.js";


// ==========================================
// DUMMY PASSWORD HASH
// ==========================================

// Dummy hash for unknown accounts

// Generate a dummy password hash to perform password verification
// even when the submitted email address does not exist.
// This helps reduce timing differences between login attempts
// for existing and nonexistent customer accounts.
const dummyHash = await hashPassword(
    crypto.randomUUID()
);


// Handle customer login requests.
export default async function customerLoginController(request) {

    // Create a URL object to access request query parameters.
    const url = new URL(request.url);


    // ==========================================
    // VALIDATE REDIRECTION DESTINATION
    // ==========================================

    // Restrict redirection destinations to approved internal routes.
    // This helps prevent open redirect vulnerabilities.
    function safeNext(value) {

        const next = String(value || "");

        // Allow redirection to the Hotels page or a booking form
        // containing a positive numeric room ID.
        if (
            next === "/hotels" ||
            /^\/bookings\/add\?roomId=[1-9]\d*$/.test(next)
        ) {
            return next;
        }

        // Use the customer dashboard as the default destination
        // when no valid redirection route is provided.
        return "/customer/dashboard";
    }

    // Retrieve and validate the requested redirection destination.
    const next = safeNext(
        url.searchParams.get("next")
    );


    // ==========================================
    // LOGIN PAGE RENDERING
    // ==========================================

    // Reusable helper function for displaying the login page
    // with optional error messages, email values,
    // registration confirmation and HTTP response status.
    function showPage(
        error = "",
        email = "",
        registered = false,
        status = 200
    ) {

        // Render the customer login view using the shared website layout.
        const response = render(
            () => customerLoginView(
                error,
                email,
                registered,
                next
            )
        );

        // Copy the headers from the original rendered response.
        const headers = new Headers(response.headers);

        // Prevent browsers and intermediary caches from storing
        // responses containing customer login information.
        headers.set("Cache-Control", "no-store");

        // Return the rendered login page with the appropriate
        // HTTP response status and headers.
        return new Response(response.body, {
            status,
            headers
        });

    }


    try {

        // ==========================================
        // GET: DISPLAY CUSTOMER LOGIN PAGE
        // ==========================================

        // Display customer login page

        if (request.method === "GET") {

            // Check whether the customer already has
            // a valid authentication session.
            const customer =
                await getAuthenticatedCustomer(request);

            // Redirect authenticated customers directly to their
            // approved destination instead of displaying the login form.
            if (customer) {

                return new Response(null, {

                    status: 303,

                    headers: {
                        "Location": next,
                        "Cache-Control": "no-store"
                    }

                });

            }

            // Display the login form for unauthenticated customers.
            // Show a registration success message when the registered
            // query parameter is set to "1".
            return showPage(
                "",
                "",
                url.searchParams.get("registered") === "1"
            );

        }


        // ==========================================
        // POST: PROCESS CUSTOMER LOGIN
        // ==========================================

        // Process customer login

        if (request.method === "POST") {

            // Validate the request origin to help protect against
            // cross-site request forgery (CSRF).
            if (!validOrigin(request)) {

                return new Response("Forbidden", {
                    status: 403
                });

            }


            // Retrieve the submitted login form data.
            const formData = await request.formData();

            // Normalize the submitted email address by removing
            // surrounding whitespace and converting it to lowercase.
            const email = String(
                formData.get("email") || ""
            ).trim().toLowerCase();

            // Retrieve the submitted password without modifying
            // its characters or whitespace.
            const password = String(
                formData.get("password") || ""
            );


            // ==========================================
            // VALIDATE LOGIN CREDENTIALS
            // ==========================================

            // Validate submitted information

            // Ensure both email and password are provided.
            // Check the maximum permitted lengths and validate
            // the basic format of the email address.
            if (
                !email ||
                !password ||
                email.length > 190 ||
                password.length > 128 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
            ) {

                // Redisplay the login form with a validation error.
                // Preserve the submitted email but not the password.
                return showPage(
                    "Please enter a valid email and password.",
                    email,
                    false,
                    400
                );

            }


            // ==========================================
            // RETRIEVE CUSTOMER ACCOUNT
            // ==========================================

            // Find customer account

            // Search the database for a customer account
            // associated with the submitted email address.
            const customer =
                await getCustomerByEmail(email);


            // ==========================================
            // VERIFY CUSTOMER PASSWORD
            // ==========================================

            // Verify password

            // Compare the submitted password with the stored password hash.
            // Use the dummy hash if the customer account does not exist
            // to help reduce authentication timing differences.
            const passwordMatches = await verifyPassword(
                password,
                customer?.password_hash || dummyHash
            );


            // Reject authentication if the customer does not exist,
            // the account is inactive or the password is incorrect.
            if (
                !customer ||
                Number(customer.is_active) !== 1 ||
                !passwordMatches
            ) {

                // Return a generic authentication error without revealing
                // whether the email address exists in the database.
                return showPage(
                    "Invalid email address or password.",
                    email,
                    false,
                    401
                );

            }


            // ==========================================
            // REMOVE EXPIRED CUSTOMER SESSIONS
            // ==========================================

            // Remove expired sessions

            // Delete expired authentication sessions from the database
            // to remove session records that are no longer valid.
            await deleteExpiredCustomerSessions();


            // ==========================================
            // REMOVE PREVIOUS BROWSER SESSION
            // ==========================================

            // Remove previous browser session

            // Retrieve any existing customer session token
            // from the browser's authentication cookie.
            const previousToken =
                getCustomerSessionToken(request);

            // Invalidate the previous session before creating a new one.
            // This helps protect against session fixation.
            if (previousToken) {

                await deleteCustomerSession(previousToken);

            }


            // ==========================================
            // CREATE NEW CUSTOMER SESSION
            // ==========================================

            // Generate new session

            // Generate a new authentication token using
            // the shared customer session utility.
            const token =
                generateCustomerSessionToken();


            // Create a new database session associated with
            // the authenticated customer's unique ID.
            await createCustomerSession(
                customer.customer_id,
                token
            );


            // ==========================================
            // CREATE AUTHENTICATION COOKIE
            // ==========================================

            // Create session cookie

            // Generate the customer authentication cookie
            // containing the newly created session token.
            const cookie =
                createCustomerCookie(request, token);


            // ==========================================
            // SUCCESSFUL CUSTOMER LOGIN
            // ==========================================

            // Redirect to customer dashboard

            // Redirect the authenticated customer to the validated
            // destination, which defaults to the customer dashboard.
            return new Response(null, {

                // HTTP status 303 instructs the browser to follow
                // the redirect using a GET request.
                status: 303,

                headers: {

                    // Specify the approved redirection destination.
                    "Location": next,

                    // Send the authentication cookie to the browser
                    // so subsequent requests can identify the customer.
                    "Set-Cookie": cookie,

                    // Prevent caching of the authentication response.
                    "Cache-Control": "no-store"

                }

            });

        }


        // ==========================================
        // UNSUPPORTED REQUEST METHODS
        // ==========================================

        // Return HTTP status 405 if the request method
        // is neither GET nor POST.
        return new Response("Method Not Allowed", {

            status: 405,

            // Inform the client which HTTP methods are supported.
            headers: {
                "Allow": "GET, POST"
            }

        });


    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected authentication errors to the server console
        // for debugging and troubleshooting.
        console.error("Customer login error:", error);

        // Display a user-friendly error message with HTTP status 500
        // without exposing internal database or authentication details.
        return showPage(
            "Unable to sign in. Please try again.",
            "",
            false,
            500
        );

    }

}