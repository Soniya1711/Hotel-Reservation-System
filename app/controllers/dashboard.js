/*
 * DASHBOARD CONTROLLER
 * Handles requests for the Admin and Staff management dashboard.
 * Verifies user authentication and management permissions,
 * retrieves hotel, room and booking statistics from the database,
 * and displays the management dashboard.
 */

// Import the shared administration layout renderer.
import adminRender from "../adminrender.js";

// Import the management dashboard view.
import dashboardView from "../views/dashboard.js";

// Import the model function responsible for retrieving dashboard statistics.
import getDashboardStatistics
    from "../models/dashboard.js";

// Import authentication and authorization functions.
import {
    getAuthenticatedUser,
    hasManagementAccess
} from "../utils/auth.js";


// Handle requests for the management dashboard.
export default async function dashboardController(request) {

    try {

        // ==========================================
        // AUTHENTICATION AND AUTHORIZATION
        // ==========================================

        // Verify the authenticated user
        // Retrieve the user associated with the current session.
        const user = await getAuthenticatedUser(request);

        // Only Admin and Staff can access the dashboard
        if (!hasManagementAccess(user)) {

            // Redirect unauthorized users to the staff login page.
            return Response.redirect(
                new URL("/login", request.url),
                303
            );
        }


        // ==========================================
        // RETRIEVE DASHBOARD STATISTICS
        // ==========================================

        // Retrieve statistics from MySQL
        // Includes hotel totals, room availability, booking status
        // statistics and recent customer reservations.
        const stats = await getDashboardStatistics();


        // ==========================================
        // DISPLAY MANAGEMENT DASHBOARD
        // ==========================================

        // Display the management dashboard
        // Pass the retrieved statistics and authenticated user
        // to the dashboard view.
        // Use the administration renderer to provide the management
        // layout, navigation sidebar and page title.
        return adminRender(
            () => dashboardView(stats, user),
            user,
            "Dashboard"
        );

    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected errors to the server console for debugging.
        console.error("Dashboard error:", error);

        // Return a generic internal server error response
        // without exposing internal database or server details.
        return new Response(
            "Unable to load the dashboard.",
            { status: 500 }
        );
    }
}