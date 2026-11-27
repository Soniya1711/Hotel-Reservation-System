/*
 * EDIT ROOM CONTROLLER
 * Handles requests for editing existing hotel rooms.
 * Allows authorized administrators and staff to update room information,
 * validate submitted form data and replace room images.
 * Handles database updates, duplicate room numbers and unexpected errors.
 */

// Import the required room model functions
import {
    getRoomById,
    getHotelOptions,
    updateRoom
} from "../models/rooms.js";

// Import the renderer and Edit Room view
import render from "../render.js";
import editRoomView from "../views/editroom.js";

// Import the image upload function
import uploadImage from "../utils/uploadimage.js";

// Import authentication functions
import {
    getAuthenticatedUser,
    hasManagementAccess
} from "../utils/auth.js";


// Handle requests for editing a room
export default async function editRoomController(request) {

    try {

        // =====================================
        // AUTHENTICATION AND AUTHORIZATION
        // =====================================

        // Check Admin and Staff permissions
        const user = await getAuthenticatedUser(request);

        // Determine whether the authenticated user has management access.
        const canManage = hasManagementAccess(user);

        // Prevent unauthorized users from editing room records.
        if (!canManage) {
            return new Response("Access Denied", {
                status: 403
            });
        }

        // Allow only GET and POST requests
        // GET displays the editing form, while POST processes the update.
        if (!["GET", "POST"].includes(request.method)) {
            return new Response("Method Not Allowed", {
                status: 405
            });
        }


        // =====================================
        // RETRIEVE EXISTING ROOM
        // =====================================

        // Get the selected room ID
        const url = new URL(request.url);

        // Extract the room ID from the URL query parameters.
        const roomId = Number(url.searchParams.get("id"));

        // Validate room ID
        // Ensure the ID is a positive and safe integer.
        if (!Number.isSafeInteger(roomId) || roomId <= 0) {
            return new Response("Invalid Room ID", {
                status: 400
            });
        }

        // Retrieve the existing room
        const room = await getRoomById(roomId);

        // Return a 404 response if the selected room does not exist.
        if (!room) {
            return new Response("Room Not Found", {
                status: 404
            });
        }


        // =====================================
        // GET: DISPLAY EDIT ROOM FORM
        // =====================================

        if (request.method === "GET") {

            // Retrieve available hotels for the hotel selection dropdown.
            const hotels = await getHotelOptions();

            // Render the editing form with the existing room information,
            // hotel options and authenticated management user.
            return render(
                () => editRoomView(room, hotels),
                canManage,
                user
            );
        }


        // =====================================
        // POST: UPDATE ROOM INFORMATION
        // =====================================

        if (request.method === "POST") {

            // Check that the form comes from our website
            // This origin check helps protect against
            // cross-site request forgery (CSRF).
            if (request.headers.get("origin") !== url.origin) {
                return new Response("Invalid request origin", {
                    status: 403
                });
            }

            // Retrieve submitted form data
            const formData = await request.formData();

            // Extract the selected hotel ID as a numeric value.
            const hotel_id =
                Number(formData.get("hotel_id"));

            // Retrieve the room number and remove surrounding whitespace.
            const room_number =
                String(formData.get("room_number") ?? "").trim();

            // Retrieve the selected room type.
            const room_type =
                String(formData.get("room_type") ?? "").trim();

            // Convert the submitted nightly room price into a number.
            const price_per_night =
                Number(formData.get("price_per_night"));

            // Convert the submitted guest capacity into a number.
            const capacity =
                Number(formData.get("capacity"));

            // Retrieve the selected room availability status.
            const availability =
                String(formData.get("availability"));


            // =====================================
            // VALIDATE ROOM INFORMATION
            // =====================================

            // Ensure the selected hotel ID is a positive and safe integer.
            if (!Number.isSafeInteger(hotel_id) || hotel_id <= 0) {

                return new Response("Please select a valid hotel.", {
                    status: 400
                });
            }

            // Retrieve the hotel records to verify the selected hotel exists.
            const hotels = await getHotelOptions();

            // Reject the update if the selected hotel is not registered
            // in the database.
            if (!hotels.some(
                hotel => Number(hotel.hotel_id) === hotel_id
            )) {
                return new Response("Selected hotel does not exist.", {
                    status: 400
                });
            }

            // Check the submitted room number length.
            // The current condition rejects room numbers containing
            // exactly one character or more than ten characters.
            if (room_number.length === 1 ||
                room_number.length > 10) {

                return new Response(
                    "Room number must contain 1 to 10 characters.",
                    { status: 400 }
                );
            }

            // Define the room types supported by the reservation system.
            const allowedRoomTypes = [
                "Single",
                "Double",
                "Deluxe",
                "Suite"
            ];

            // Reject room types that are not included in the allowed list.
            if (!allowedRoomTypes.includes(room_type)) {

                return new Response("Invalid room type.", {
                    status: 400
                });
            }

            // Ensure the nightly price is a finite positive number
            // and does not exceed the supported database price limit.
            if (!Number.isFinite(price_per_night) ||
                price_per_night <= 0 ||
                price_per_night > 99999999.99) {

                return new Response("Please enter a valid price.", {
                    status: 400
                });
            }

            // Ensure guest capacity is a positive whole number
            // within the supported MySQL integer range.
            if (!Number.isInteger(capacity) ||
                capacity < 1 ||
                capacity > 2147483647) {

                return new Response("Please enter a valid capacity.", {
                    status: 400
                });
            }

            // Accept only the supported availability values.
            // "0" represents unavailable and "1" represents available.
            if (!["0", "1"].includes(availability)) {

                return new Response("Invalid availability.", {
                    status: 400
                });
            }


            // =====================================
            // HANDLE ROOM IMAGE
            // =====================================

            // Keep the existing image by default
            let image_path = room.image_path;

            // Store the new image path separately so the uploaded file
            // can be removed if the database update fails.
            let newImagePath = null;

            // Retrieve the optional image file from the submitted form.
            const image = formData.get("image");

            // Replace the image only if a new one is selected
            if (image instanceof File && image.size > 0) {

                try {

                    // Validate and upload the new image using the
                    // shared image upload utility.
                    newImagePath = await uploadImage(image);

                    // Replace the existing image path with the new path.
                    image_path = newImagePath;

                } catch (error) {

                    // Return a validation error if the image upload fails.
                    return new Response(error.message, {
                        status: 400
                    });
                }
            }


            // =====================================
            // UPDATE ROOM IN MYSQL
            // =====================================

            try {

                // Call the room model to update the selected room record
                // using the validated form information.
                await updateRoom(roomId, {

                    hotel_id,
                    room_number,
                    room_type,
                    price_per_night,
                    capacity,

                    // Convert availability into a numeric database value.
                    availability: Number(availability),

                    image_path

                });

            } catch (error) {

                // Remove the new upload if the update fails
                // This prevents newly uploaded images from remaining
                // in the uploads directory without an associated update.
                if (newImagePath) {
                    await Deno.remove(`.${newImagePath}`)
                        .catch(console.error);
                }

                // Handle MySQL duplicate entry errors.
                // Inform the user when the database rejects a duplicate
                // room number in the selected hotel.
                if (error.code === "ER_DUP_ENTRY") {

                    return new Response(
                        "This room number already exists in the selected hotel.",
                        { status: 409 }
                    );
                }

                // Pass other database errors to the outer error handler.
                throw error;
            }


            // =====================================
            // SUCCESSFUL ROOM UPDATE
            // =====================================

            // Redirect to the Rooms page
            // HTTP status 303 instructs the browser to follow
            // the redirect using a GET request.
            return Response.redirect(
                new URL("/rooms", request.url),
                303
            );
        }

    } catch (error) {

        // =====================================
        // ERROR HANDLING
        // =====================================

        // Log unexpected errors to the server console for debugging.
        console.error("Error updating room:", error);

        // Return a generic internal server error response
        // without exposing internal implementation details.
        return new Response("Unable to update room.", {
            status: 500
        });
    }
}