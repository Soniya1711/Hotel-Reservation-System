/*
 * BOOKINGS CONTROLLER
 * Handles requests for the Booking Management page.
 * Allows authorized administrators and staff to view, search
 * and filter customer reservations.
 * Retrieves booking records, calculates booking statistics
 * and renders the management interface.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the model function for retrieving booking records.
import getBookings from "../models/bookings.js";

// Import the Booking Management page view.
import bookingsView from "../views/bookings.js";

// Import the booking management authorization utility.
import {
    getBookingManager
} from "../utils/booking.js";


// Handle requests for the Booking Management page.
export default async function bookingsController(request) {

    try {

        // ==========================================
        // AUTHENTICATION AND AUTHORIZATION
        // ==========================================

        // Retrieve the authenticated user with booking management access.
        const user = await getBookingManager(request);

        // Restrict access to authorized administrators and staff.
        if (!user) {

            return new Response(
                "Access denied. Staff/Admin login required.",
                { status: 403 }
            );
        }


        // ==========================================
        // RETRIEVE SEARCH AND FILTER PARAMETERS
        // ==========================================

        // Create a URL object to access the request query parameters.
        const url = new URL(request.url);

        // Define the supported booking statuses.
        const allowedStatuses = [
            "pending",
            "confirmed",
            "cancelled",
            "completed"
        ];

        // Retrieve the selected booking status from the URL.
        // Use an empty string when no status filter is provided.
        const status =
            url.searchParams.get("status") ?? "";

        // Create an object containing the selected search
        // and filtering criteria.
        const filters = {

            // Retrieve the search keyword and remove
            // surrounding whitespace.
            search: (
                url.searchParams.get("search") ?? ""
            ).trim(),

            // Accept only supported booking statuses.
            // Use an empty string if the supplied status is invalid.
            status: allowedStatuses.includes(status)
                ? status
                : ""

        };


        // ==========================================
        // RETRIEVE BOOKINGS FROM MYSQL
        // ==========================================

        // Retrieve all booking records for calculating
        // the overall booking statistics.
        const allBookings = await getBookings();

        // Retrieve filtered booking records when a search keyword
        // or booking status has been selected.
        // Otherwise, reuse the complete list of bookings.
        const bookings =
            filters.search || filters.status
                ? await getBookings(filters)
                : allBookings;


        // ==========================================
        // CALCULATE BOOKING STATISTICS
        // ==========================================

        // Calculate statistics using all booking records
        // so the summary counts remain unchanged when
        // search or status filters are applied.
        const statistics = {

            // Count the total number of reservations.
            total: allBookings.length,

            // Count reservations awaiting confirmation.
            pending: allBookings.filter(
                b => b.status === "pending"
            ).length,

            // Count reservations that have been confirmed.
            confirmed: allBookings.filter(
                b => b.status === "confirmed"
            ).length,

            // Count reservations that have been cancelled.
            cancelled: allBookings.filter(
                b => b.status === "cancelled"
            ).length,

            // Count reservations marked as completed.
            completed: allBookings.filter(
                b => b.status === "completed"
            ).length

        };


        // ==========================================
        // DISPLAY BOOKING MANAGEMENT PAGE
        // ==========================================

        // Render the Booking Management page with the retrieved
        // reservations, active filters and calculated statistics.
        const response = await render(
            () => bookingsView(
                bookings,
                filters,
                statistics
            ),

            // Enable the administration layout.
            true,

            // Pass the authenticated management user to the renderer.
            user
        );

        // Prevent browsers and intermediary caches from storing
        // pages containing private customer and reservation information.
        response.headers.set(
            "Cache-Control", "no-store"
        );

        // Return the rendered Booking Management page.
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
            "Unable to load bookings.",
            { status: 500 }
        );
    }
}