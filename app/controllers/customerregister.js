/*
 * CUSTOMER REGISTRATION CONTROLLER
 * Handles requests for creating new customer accounts.
 * Performs form processing, input validation, duplicate email checks
 * and secure password hashing before saving customer information.
 * Redirects successfully registered customers to the customer login page.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the customer registration page view.
import customerRegisterView
    from "../views/customerregister.js";

// Import the customer model functions for retrieving
// and creating customer accounts.
import {
    getCustomerByEmail,
    createCustomer
} from "../models/customers.js";

// Import the customer registration validation utility.
import {
    validateCustomerRegistration
} from "../utils/customervalidation.js";

// Import the password hashing utility.
import {
    hashPassword
} from "../utils/password.js";

// Import the request origin validation utility.
import {
    validOrigin
} from "../utils/booking.js";


// Handle customer registration requests.
export default async function customerRegisterController(request) {

    // ==========================================
    // REGISTRATION PAGE RENDERING
    // ==========================================

    // Reusable helper function for displaying the registration page
    // with optional error messages, submitted values and HTTP status codes.
    function showPage(error = "", values = {}, status = 200) {

        // Render the registration view using the shared website layout.
        const response = render(
            () => customerRegisterView(error, values)
        );

        // Copy the headers from the original rendered response.
        const headers = new Headers(response.headers);

        // Prevent browsers and intermediary caches from storing
        // responses containing customer registration information.
        headers.set("Cache-Control", "no-store");

        // Return the rendered page with the appropriate
        // HTTP status code and response headers.
        return new Response(response.body, {
            status,
            headers
        });
    }


    try {

        // ==========================================
        // GET: DISPLAY REGISTRATION PAGE
        // ==========================================

        // Display registration page

        // Handle GET requests by displaying an empty registration form.
        if (request.method === "GET") {

            return showPage();

        }


        // ==========================================
        // POST: PROCESS REGISTRATION FORM
        // ==========================================

        // Process registration form

        if (request.method === "POST") {

            // Protect against cross-origin form submissions

            // Validate the request origin to help protect against
            // cross-site request forgery (CSRF).
            if (!validOrigin(request)) {

                return new Response("Forbidden", {
                    status: 403
                });

            }


            // Retrieve the submitted registration form data.
            const formData = await request.formData();


            // ==========================================
            // EXTRACT CUSTOMER INFORMATION
            // ==========================================

            // Create an object containing the submitted customer details.
            // Use empty strings when form values are missing.
            const customer = {

                // Retrieve the customer's full name
                // and remove surrounding whitespace.
                full_name: String(
                    formData.get("full_name") || ""
                ).trim(),

                // Normalize the email address by removing surrounding
                // whitespace and converting it to lowercase.
                email: String(
                    formData.get("email") || ""
                ).trim().toLowerCase(),

                // Retrieve the customer's telephone number.
                phone: String(
                    formData.get("phone") || ""
                ).trim(),

                // Retrieve the submitted password without modifying
                // its characters or whitespace.
                password: String(
                    formData.get("password") || ""
                ),

                // Retrieve the confirmation password for validation.
                confirm_password: String(
                    formData.get("confirm_password") || ""
                )

            };


            // ==========================================
            // PRESERVE SUBMITTED FORM VALUES
            // ==========================================

            // Preserve only non-password form values

            // Retain the customer's personal information so that
            // the form can be repopulated if registration fails.
            // Passwords are excluded to avoid displaying sensitive
            // information in the rendered registration form.
            const values = {

                full_name: customer.full_name,
                email: customer.email,
                phone: customer.phone

            };


            // ==========================================
            // VALIDATE CUSTOMER INFORMATION
            // ==========================================

            // Validate customer information

            // Check the submitted name, email address, telephone number,
            // password requirements and password confirmation.
            const validationError =
                validateCustomerRegistration(customer);

            // Redisplay the registration form with the validation error
            // and previously submitted non-password values.
            if (validationError) {

                return showPage(
                    validationError,
                    values,
                    400
                );

            }


            // ==========================================
            // CHECK FOR DUPLICATE EMAIL ADDRESS
            // ==========================================

            // Check whether email already exists

            // Search the database for an existing customer account
            // associated with the submitted email address.
            const existingCustomer =
                await getCustomerByEmail(customer.email);

            // Prevent registration if the email address is already
            // associated with an existing customer account.
            if (existingCustomer) {

                return showPage(
                    "Unable to register with this email. Please sign in or use another email address.",
                    values,
                    400
                );

            }


            // ==========================================
            // PASSWORD HASHING
            // ==========================================

            // Securely hash the password

            // Generate a secure password hash using the shared
            // password hashing utility.
            // This prevents the plaintext password from being
            // stored directly in the database.
            const passwordHash =
                await hashPassword(customer.password);


            // ==========================================
            // CREATE CUSTOMER ACCOUNT IN MYSQL
            // ==========================================

            // Save customer in the database

            try {

                // Call the customer model to create a new account
                // using the validated customer information.
                await createCustomer({

                    full_name: customer.full_name,

                    email: customer.email,

                    phone: customer.phone,

                    // Store the generated password hash
                    // instead of the original password.
                    password_hash: passwordHash

                });

            } catch (error) {

                // Handle simultaneous duplicate registrations

                // Handle MySQL duplicate entry errors if another
                // registration with the same email address occurs
                // after the initial duplicate email check.
                if (error.code === "ER_DUP_ENTRY") {

                    return showPage(
                        "Unable to register with this email. Please sign in or use another email address.",
                        values,
                        400
                    );

                }

                // Pass other database errors to the outer error handler.
                throw error;

            }


            // ==========================================
            // SUCCESSFUL CUSTOMER REGISTRATION
            // ==========================================

            // Redirect to customer login

            // Redirect the customer to the login page after
            // successfully creating their account.
            // The registered query parameter indicates that
            // registration was completed successfully.
            return new Response(null, {

                // HTTP status 303 instructs the browser to follow
                // the redirect using a GET request.
                status: 303,

                headers: {

                    "Location": "/customer/login?registered=1",

                    // Prevent caching of the registration response.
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

        // Log unexpected registration errors to the server console
        // for debugging and troubleshooting.
        console.error("Customer registration error:", error);

        // Display a user-friendly error message with HTTP status 500
        // without exposing internal database or server details.
        return showPage(
            "Unable to create your account. Please try again.",
            {},
            500
        );

    }

}