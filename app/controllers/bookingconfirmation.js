/*
 * BOOKING CONFIRMATION CONTROLLER
 * Handles requests for displaying booking confirmation details.
 * Validates the booking reference, retrieves the corresponding
 * reservation from the database and renders the confirmation page.
 * Applies privacy-related response headers and handles errors.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the model function for retrieving a booking
// using its unique booking reference.
import {
    getBookingByReference
} from "../models/bookings.js";

// Import the booking confirmation page view.
import bookingConfirmationView
    from "../views/bookingconfirmation.js";


// Handle requests for the booking confirmation page.
export default async function bookingConfirmationController(
    request
) {

    try {

        // ==========================================
        // RETRIEVE BOOKING REFERENCE
        // ==========================================

        // Create a URL object to access the request query parameters.
        const url = new URL(request.url);

        // Extract the booking reference from the URL.
        // Use an empty string if no reference is provided.
        const reference =
            url.searchParams.get("reference") ?? "";


        // ==========================================
        // VALIDATE BOOKING REFERENCE
        // ==========================================

        // Validate the booking reference using a regular expression.
        // Ensure that it follows the expected UUID format,
        // containing hexadecimal characters and hyphens.
        // The case-insensitive flag allows uppercase and lowercase letters.
        if (
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
                .test(reference)
        ) {

            // Return HTTP status 400 (Bad Request)
            // if the booking reference format is invalid.
            return new Response(
                "Invalid booking reference.",
                { status: 400 }
            );
        }


        // ==========================================
        // RETRIEVE BOOKING FROM MYSQL
        // ==========================================

        // Retrieve the reservation associated with
        // the validated booking reference.
        const booking =
            await getBookingByReference(reference);

        // Return HTTP status 404 if no matching
        // reservation exists in the database.
        if (!booking) {

            return new Response(
                "Booking not found.",
                { status: 404 }
            );
        }


        // ==========================================
        // DISPLAY BOOKING CONFIRMATION PAGE
        // ==========================================

        // Render the confirmation page with the retrieved
        // reservation information using the public website layout.
        const response = await render(
            () => bookingConfirmationView(booking),

            // Disable the administration layout.
            false,

            // No staff or administrator information is required.
            null
        );


        // ==========================================
        // PRIVACY AND RESPONSE HEADERS
        // ==========================================

        // Prevent browsers and intermediary caches from storing
        // pages containing reservation information.
        response.headers.set(
            "Cache-Control", "no-store"
        );

        // Prevent the browser from sending the confirmation page URL
        // as referrer information when navigating to other resources.
        // This helps protect the booking reference contained in the URL.
        response.headers.set(
            "Referrer-Policy", "no-referrer"
        );

        // Return the rendered booking confirmation page.
        return response;

    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected errors to the server console
        // for debugging and troubleshooting.
        console.error(error);

        // Return a generic internal server error response
        // without exposing internal database or server details.
        return new Response(
            "Unable to display booking confirmation.",
            { status: 500 }
        );
    }
}