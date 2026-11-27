/*
 * CUSTOMER DASHBOARD CONTROLLER
 * Handles requests for the customer's personal dashboard.
 * Verifies customer authentication, retrieves personal reservations
 * and calculates booking statistics.
 * Displays customer account information and reservation history.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the customer dashboard page view.
import customerDashboardView
    from "../views/customerdashboard.js";

// Import the customer authentication utility.
import {
    getAuthenticatedCustomer
} from "../utils/customerauth.js";

// Import the booking model function for retrieving
// reservations associated with a specific customer.
import {
    getBookingsByCustomerId
} from "../models/bookings.js";


// Handle requests for the customer dashboard.
export default async function customerDashboardController(request) {

    try {

        // ==========================================
        // CUSTOMER AUTHENTICATION
        // ==========================================

        // Retrieve the authenticated customer associated
        // with the current session.
        const customer =
            await getAuthenticatedCustomer(request);


        // Prevent unauthenticated access

        // Redirect customers to the login page if they
        // do not have a valid authentication session.
        if (!customer) {

            return new Response(null, {

                // HTTP status 303 instructs the browser
                // to follow the redirect using a GET request.
                status: 303,

                headers: {

                    // Specify the customer login page.
                    "Location": "/customer/login",

                    // Prevent caching of the redirect response.
                    "Cache-Control": "no-store"

                }

            });

        }


        // ==========================================
        // RETRIEVE CUSTOMER RESERVATIONS
        // ==========================================

        // Retrieve customer's reservations

        // Retrieve only the reservations associated with
        // the authenticated customer's unique ID.
        // This prevents customers from viewing other
        // customers' reservations through the dashboard.
        const bookings =
            await getBookingsByCustomerId(
                customer.customer_id
            );


        // ==========================================
        // CALCULATE BOOKING STATISTICS
        // ==========================================

        // Calculate booking statistics

        // Create a statistics object containing the total
        // number of reservations and counts for each booking status.
        const statistics = {

            // Count all reservations belonging to the customer.
            total: bookings.length,

            // Count reservations awaiting confirmation.
            pending: bookings.filter(
                booking => booking.status === "pending"
            ).length,

            // Count reservations that have been confirmed.
            confirmed: bookings.filter(
                booking => booking.status === "confirmed"
            ).length,

            // Count reservations that have been cancelled.
            cancelled: bookings.filter(
                booking => booking.status === "cancelled"
            ).length,

            // Count reservations marked as completed.
            completed: bookings.filter(
                booking => booking.status === "completed"
            ).length

        };


        // ==========================================
        // DISPLAY CUSTOMER DASHBOARD
        // ==========================================

        // Render customer dashboard

        // Pass the authenticated customer's information,
        // personal reservations and calculated statistics
        // to the customer dashboard view.
        const response = render(

            () => customerDashboardView(
                customer,
                bookings,
                statistics
            ),

            // Disable the administration layout.
            false,

            // No authenticated staff or administrator is required.
            null,

            // Pass the authenticated customer to the renderer
            // to display the appropriate customer navigation.
            customer

        );

        // Prevent browsers and intermediary caches from storing
        // pages containing private customer and reservation information.
        response.headers.set(
            "Cache-Control",
            "no-store"
        );

        // Return the rendered customer dashboard response.
        return response;


    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected dashboard errors to the server console
        // for debugging and troubleshooting.
        console.error(
            "Customer dashboard error:",
            error
        );

        // Return a generic internal server error response
        // without exposing sensitive customer or database details.
        return new Response(
            "Internal Server Error",
            { status: 500 }
        );

    }

}