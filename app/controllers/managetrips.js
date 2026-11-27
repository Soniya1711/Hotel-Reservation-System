/*
 * MANAGE TRIPS CONTROLLER
 * Allows customers to retrieve their reservation information
 * using their booking reference and email address.
 * Handles request processing, input validation, database searches
 * and the display of reservation information or error messages.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the Manage Your Trips page view.
import manageTripsView from "../views/managetrips.js";

// Import the model function responsible for finding customer reservations.
import { findCustomerBooking } from "../models/bookings.js";


export default async function manageTripsController(request) {

    // Render the page and prevent private information
    // from being stored in the browser cache

    // Reusable helper function for displaying the search form,
    // reservation information or an error message.
    function showPage(booking = null, error = "") {

        const response = render(
            () => manageTripsView(booking, error)
        );

        // Prevent browsers and intermediary caches from storing
        // responses containing private reservation information.
        response.headers.set("Cache-Control", "no-store");

        // Prevent the browser from sharing the current page URL
        // through the Referer header when navigating to other pages.
        response.headers.set(
            "Referrer-Policy",
            "no-referrer"
        );

        return response;
    }

    try {

        // ==========================================
        // DISPLAY BOOKING SEARCH FORM
        // ==========================================

        // Display the booking search form

        // Handle GET requests by displaying the initial search page
        // without reservation information or error messages.
        if (request.method === "GET") {

            return showPage();

        }


        // ==========================================
        // PROCESS BOOKING SEARCH
        // ==========================================

        // Process the booking search

        if (request.method === "POST") {

            // Reject browser requests explicitly marked
            // as coming from another website

            // This check helps protect against cross-site requests.
            if (
                request.headers.get("Sec-Fetch-Site") === "cross-site"
            ) {
                return new Response("Forbidden", {
                    status: 403
                });
            }

            // Retrieve the submitted booking search form data.
            const formData = await request.formData();

            // Extract the booking reference and remove surrounding whitespace.
            // Use an empty string if no reference was submitted.
            const reference = String(
                formData.get("reference") || ""
            ).trim();

            // Extract the customer's email address
            // and remove surrounding whitespace.
            const email = String(
                formData.get("email") || ""
            ).trim();


            // ==========================================
            // VALIDATE BOOKING REFERENCE
            // ==========================================

            // Validate booking reference

            // Define the expected UUID format for booking references.
            // The case-insensitive flag accepts uppercase and lowercase
            // hexadecimal characters.
            const referencePattern =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

            // Display a validation error if the submitted booking
            // reference does not match the expected format.
            if (!referencePattern.test(reference)) {

                return showPage(
                    null,
                    "Please enter a valid booking reference."
                );

            }


            // ==========================================
            // VALIDATE EMAIL ADDRESS
            // ==========================================

            // Validate email address

            // Define a regular expression to check
            // the basic format of the customer's email address.
            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            // Ensure the email address follows the expected format
            // and does not exceed the maximum length of 190 characters.
            if (
                !emailPattern.test(email) ||
                email.length > 190
            ) {

                return showPage(
                    null,
                    "Please enter a valid email address."
                );

            }


            // ==========================================
            // RETRIEVE CUSTOMER RESERVATION
            // ==========================================

            // Search the database using reference and email

            // Call the booking model to retrieve a reservation
            // matching both the supplied booking reference
            // and the customer's email address.
            const booking = await findCustomerBooking(
                reference,
                email
            );


            // Display an error if no matching booking exists

            // Return a general error message without revealing
            // which of the submitted values did not match.
            if (!booking) {

                return showPage(
                    null,
                    "No matching reservation found. Please check your booking reference and email address."
                );

            }


            // ==========================================
            // DISPLAY RESERVATION INFORMATION
            // ==========================================

            // Display the customer's reservation

            // Render the Manage Your Trips page with the retrieved
            // reservation information.
            return showPage(booking);

        }


        // ==========================================
        // UNSUPPORTED REQUEST METHODS
        // ==========================================

        // Return HTTP status 405 when the request method
        // is neither GET nor POST.
        return new Response("Method Not Allowed", {
            status: 405
        });

    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected errors to the server console for debugging.
        console.error("Manage trips error:", error);

        // Display a user-friendly error message without exposing
        // internal database or server implementation details.
        return showPage(
            null,
            "Unable to retrieve your reservation. Please try again."
        );

    }
}