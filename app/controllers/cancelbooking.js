/*
 * CANCEL BOOKING CONTROLLER
 * Handles requests for cancelling existing customer reservations.
 * Allows authorized administrators and staff to cancel eligible bookings.
 * Performs authentication, request validation and booking ID validation
 * before updating the reservation status in the database.
 */

// Import the booking model function responsible for cancelling reservations.
import {
    cancelBooking
} from "../models/bookings.js";

// Import booking authorization and request validation utilities.
import {
    getBookingManager,
    validOrigin,
    validId
} from "../utils/booking.js";


// Handle requests for cancelling an existing booking.
export default async function cancelBookingController(
    request
) {

    try {

        // ==========================================
        // AUTHENTICATION AND AUTHORIZATION
        // ==========================================

        // Retrieve the authenticated user with booking management access.
        const user = await getBookingManager(request);

        // Prevent unauthorized users from cancelling reservations.
        if (!user) {

            return new Response(
                "Access denied.",
                { status: 403 }
            );
        }


        // ==========================================
        // REQUEST VALIDATION
        // ==========================================

        // Allow only POST requests because cancelling a booking
        // modifies an existing database record.
        if (request.method !== "POST") {

            return new Response(
                "Method not allowed.",
                { status: 405 }
            );
        }

        // Validate the request origin to help protect against
        // cross-site request forgery (CSRF).
        if (!validOrigin(request)) {

            return new Response(
                "Forbidden",
                { status: 403 }
            );
        }


        // ==========================================
        // RETRIEVE AND VALIDATE BOOKING ID
        // ==========================================

        // Retrieve the submitted cancellation form data.
        const formData = await request.formData();

        // Extract the booking ID from the form
        // and convert it into a numeric value.
        const bookingId = Number(
            formData.get("booking_id")
        );

        // Ensure the supplied booking ID is valid.
        if (!validId(bookingId)) {

            return new Response(
                "Invalid booking ID.",
                { status: 400 }
            );
        }


        // ==========================================
        // CANCEL BOOKING IN MYSQL
        // ==========================================

        // Call the booking model to cancel the selected reservation.
        // The booking status is updated to cancelled instead of
        // permanently deleting the reservation from the database.
        // This preserves the customer's reservation history.
        const cancelled = await cancelBooking(bookingId);

        // Return HTTP status 409 (Conflict) if the selected
        // reservation cannot be cancelled.
        if (!cancelled) {

            return new Response(
                "This booking cannot be cancelled.",
                { status: 409 }
            );
        }


        // ==========================================
        // SUCCESSFUL BOOKING CANCELLATION
        // ==========================================

        // Redirect the user to the Booking Management page
        // after successfully cancelling the reservation.
        // HTTP status 303 instructs the browser to follow
        // the redirect using a GET request.
        return Response.redirect(
            new URL("/bookings", request.url),
            303
        );

    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected cancellation errors to the server console
        // for debugging and troubleshooting.
        console.error(error);

        // Return a generic internal server error response
        // without exposing internal database or server details.
        return new Response(
            "Unable to cancel booking.",
            { status: 500 }
        );
    }
}