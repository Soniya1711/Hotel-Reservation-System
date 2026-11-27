/*
 * UPDATE BOOKING STATUS CONTROLLER
 * Handles requests from administrators and staff to update
 * the status of an existing customer reservation.
 * Performs authorization, request validation and booking status
 * validation before updating the database.
 */

// Import the model function responsible for updating booking statuses.
import {
    updateBookingStatus
} from "../models/bookings.js";

// Import authorization and request validation utilities.
import {
    getBookingManager,
    validOrigin,
    validId
} from "../utils/booking.js";


export default async function updateBookingStatusController(
    request
) {

    try {

        // ==========================================
        // AUTHORIZATION
        // ==========================================

        // Retrieve the authenticated user with booking management access.
        const user = await getBookingManager(request);

        // Deny access if the user does not have management permissions.
        if (!user) {

            return new Response(
                "Access denied.",
                { status: 403 }
            );
        }

        // ==========================================
        // REQUEST VALIDATION
        // ==========================================

        // Allow only POST requests because this operation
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
        // RETRIEVE FORM DATA
        // ==========================================

        // Retrieve the submitted booking status form information.
        const formData = await request.formData();

        // Extract the booking ID and convert it into a numeric value.
        const bookingId = Number(
            formData.get("booking_id")
        );

        // Retrieve the requested booking status.
        // Use an empty string if no status was submitted.
        const status = String(
            formData.get("status") ?? ""
        );

        // Define the permitted target booking statuses.
        const allowedStatuses = [
            "confirmed",
            "cancelled",
            "completed"
        ];

        // ==========================================
        // VALIDATE BOOKING DETAILS
        // ==========================================

        // Ensure the booking ID is valid and the requested status
        // is included in the list of permitted statuses.
        if (
            !validId(bookingId) ||
            !allowedStatuses.includes(status)
        ) {

            return new Response(
                "Invalid booking details.",
                { status: 400 }
            );
        }

        // ==========================================
        // UPDATE BOOKING STATUS
        // ==========================================

        // Call the booking model to update the reservation status.
        // The model checks whether the requested status transition
        // is permitted according to the current status and booking dates.
        const updated = await updateBookingStatus(
            bookingId,
            status
        );

        // Return a conflict response if the status update
        // does not affect an eligible booking record.
        if (!updated) {

            return new Response(
                "This status change is not allowed.",
                { status: 409 }
            );
        }

        // ==========================================
        // SUCCESSFUL UPDATE
        // ==========================================

        // Redirect the user to the booking management page
        // after successfully updating the reservation status.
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

        // Log unexpected errors to the server console for debugging.
        console.error(error);

        // Return a generic internal server error response
        // without exposing sensitive implementation details.
        return new Response(
            "Unable to update booking status.",
            { status: 500 }
        );
    }
}