/*
 * DELETE ROOM CONTROLLER
 * Handles requests for deleting existing hotel rooms.
 * Allows authorized administrators and staff to remove room records.
 * Performs authentication, request validation and room existence checks.
 * Handles database errors and prevents deletion when related records exist.
 */

// Import room model functions
import {
    getRoomById,
    deleteRoom
} from "../models/rooms.js";

// Import authentication functions
import {
    getAuthenticatedUser,
    hasManagementAccess
} from "../utils/auth.js";


// Handle requests for deleting a room
export default async function deleteRoomController(request) {

    try {

        // ==========================================
        // AUTHENTICATION AND AUTHORIZATION
        // ==========================================

        // Check Admin and Staff permissions
        const user = await getAuthenticatedUser(request);

        // Determine whether the authenticated user has management access.
        const canManage = hasManagementAccess(user);

        // Prevent unauthorized users from deleting room records.
        if (!canManage) {

            return new Response("Access Denied", {
                status: 403
            });
        }


        // ==========================================
        // REQUEST VALIDATION
        // ==========================================

        // Allow only POST requests
        // Deleting a room modifies the database and should not
        // be performed through a GET request.
        if (request.method !== "POST") {

            return new Response("Method Not Allowed", {
                status: 405
            });
        }

        // Prevent requests from other websites
        const url = new URL(request.url);

        // Validate the request origin to help protect against
        // cross-site request forgery (CSRF).
        if (request.headers.get("origin") !== url.origin) {

            return new Response("Invalid request origin", {
                status: 403
            });
        }


        // ==========================================
        // RETRIEVE AND VALIDATE ROOM ID
        // ==========================================

        // Retrieve the submitted room ID
        const formData = await request.formData();

        // Extract the room ID from the submitted form
        // and convert it into a numeric value.
        const roomId = Number(formData.get("room_id"));

        // Validate the room ID
        // Ensure the supplied ID is a positive and safe integer.
        if (!Number.isSafeInteger(roomId) || roomId <= 0) {

            return new Response("Invalid Room ID", {
                status: 400
            });
        }


        // ==========================================
        // CHECK WHETHER THE ROOM EXISTS
        // ==========================================

        // Check whether the room exists
        const room = await getRoomById(roomId);

        // Return HTTP status 404 if the selected room
        // does not exist in the database.
        if (!room) {

            return new Response("Room Not Found", {
                status: 404
            });
        }


        // ==========================================
        // DELETE ROOM FROM MYSQL
        // ==========================================

        // Delete the room from MySQL
        // Call the room model using the validated room ID.
        const result = await deleteRoom(roomId);

        // Check whether the deletion affected a database record.
        // Return a 404 response if no room was deleted.
        if (result.affectedRows === 0) {

            return new Response("Room Not Found", {
                status: 404
            });
        }


        // ==========================================
        // SUCCESSFUL ROOM DELETION
        // ==========================================

        // Redirect to the Rooms page
        // HTTP status 303 instructs the browser to follow
        // the redirect using a GET request.
        return Response.redirect(
            new URL("/rooms", request.url),
            303
        );

    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected errors to the server console for debugging.
        console.error("Error deleting room:", error);

        // Prevent deletion if related database records exist
        // Handle MySQL foreign key constraint errors when the room
        // is referenced by other records, such as existing bookings.
        if (error.code === "ER_ROW_IS_REFERENCED_2") {

            // Return HTTP status 409 (Conflict) to indicate
            // that the room cannot be deleted because of its
            // relationship with other database records.
            return new Response(
                "This room cannot be deleted because it has related records.",
                { status: 409 }
            );
        }

        // Return a generic internal server error response
        // for other unexpected errors without exposing
        // internal database or server implementation details.
        return new Response("Unable to delete room.", {
            status: 500
        });
    }
}