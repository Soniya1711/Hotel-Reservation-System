/*
 * ADD ROOM CONTROLLER
 * Handles requests for adding new rooms to existing hotels.
 * Allows authorized administrators and staff to create room records.
 * Performs authentication, input validation, image uploading
 * and database insertion.
 * Handles duplicate room numbers and unexpected errors.
 */

// Import the room model functions
import {
    getHotelOptions,
    addRoom
} from "../models/rooms.js";

// Import the renderer and Add Room view
import render from "../render.js";
import addRoomView from "../views/addroom.js";

// Import the image upload function
import uploadImage from "../utils/uploadimage.js";

// Import authentication functions
import {
    getAuthenticatedUser,
    hasManagementAccess
} from "../utils/auth.js";


// Handle requests for adding a new room
export default async function addRoomController(request) {

    try {

        // ==========================================
        // AUTHENTICATION AND AUTHORIZATION
        // ==========================================

        // Check whether the user is logged in
        const user = await getAuthenticatedUser(request);

        // Determine whether the authenticated user has management access.
        const canManage = hasManagementAccess(user);

        // Only Admin and Staff can add rooms
        if (!canManage) {

            return new Response("Access Denied", {
                status: 403
            });
        }

        // Create a URL object to access the request information
        // and query parameters.
        const url = new URL(request.url);


        // ==========================================
        // GET: DISPLAY ADD ROOM FORM
        // ==========================================

        if (request.method === "GET") {

            // Retrieve selected hotel ID
            // This allows the hotel to be preselected in the form.
            const hotelId = url.searchParams.get("hotelId");

            // Retrieve hotels for the dropdown
            const hotels = await getHotelOptions();

            // Render the Add Room form with the available hotels,
            // selected hotel ID and authenticated management user.
            return render(
                () => addRoomView(hotels, hotelId),
                canManage,
                user
            );
        }


        // ==========================================
        // POST: SAVE NEW ROOM
        // ==========================================

        if (request.method === "POST") {

            // Prevent submissions from other websites
            // Validate the request origin to help protect against
            // cross-site request forgery (CSRF).
            if (request.headers.get("origin") !== url.origin) {

                return new Response("Invalid request origin", {
                    status: 403
                });
            }

            // Retrieve submitted form data
            const formData = await request.formData();


            // ==========================================
            // EXTRACT ROOM INFORMATION
            // ==========================================

            // Retrieve the selected hotel ID as a numeric value.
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


            // Retrieve uploaded image
            const image = formData.get("image");


            // ==========================================
            // VALIDATE ROOM INFORMATION
            // ==========================================

            // Ensure the selected hotel ID is a positive and safe integer.
            if (!Number.isSafeInteger(hotel_id) ||
                hotel_id <= 0) {

                return new Response("Please select a valid hotel.", {
                    status: 400
                });
            }

            // Check whether the selected hotel exists
            const hotels = await getHotelOptions();

            // Reject the submission if the selected hotel
            // does not exist in the database.
            if (!hotels.some(
                hotel => Number(hotel.hotel_id) === hotel_id
            )) {

                return new Response("Selected hotel does not exist.", {
                    status: 400
                });
            }

            // Validate room number
            // Ensure the room number contains between 1 and 10 characters.
            if (room_number.length === 0 ||
                room_number.length > 10) {

                return new Response("Invalid room number.", {
                    status: 400
                });
            }

            // Validate room type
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

            // Validate room price
            // Ensure the nightly price is a finite positive number
            // within the supported database price limit.
            if (!Number.isFinite(price_per_night) ||
                price_per_night <= 0 ||
                price_per_night > 99999999.99) {

                return new Response("Please enter a valid price.", {
                    status: 400
                });
            }

            // Validate guest capacity
            // Ensure the capacity is a positive whole number
            // within the supported MySQL integer range.
            if (!Number.isInteger(capacity) ||
                capacity < 1 ||
                capacity > 2147483647) {

                return new Response("Please enter a valid capacity.", {
                    status: 400
                });
            }

            // Validate availability
            // "0" represents unavailable and "1" represents available.
            if (!["0", "1"].includes(availability)) {

                return new Response("Invalid availability.", {
                    status: 400
                });
            }


            // ==========================================
            // UPLOAD ROOM IMAGE
            // ==========================================

            // Declare a variable to store the uploaded image path.
            let image_path;

            try {

                // Validate and upload the room image using
                // the shared image upload utility.
                image_path = await uploadImage(image);

            } catch (error) {

                // Return HTTP status 400 if image validation
                // or uploading fails.
                return new Response(error.message, {
                    status: 400
                });
            }


            // ==========================================
            // SAVE ROOM INTO MYSQL
            // ==========================================

            try {

                // Call the room model to create a new room record
                // using the validated room information and image path.
                await addRoom({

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

                // Remove uploaded image if database insertion fails
                // This prevents unused uploaded images from remaining
                // in the uploads directory.
                await Deno.remove(`.${image_path}`)
                    .catch(console.error);

                // Handle duplicate room numbers
                // Return HTTP status 409 (Conflict) if the database
                // rejects a duplicate room number in the selected hotel.
                if (error.code === "ER_DUP_ENTRY") {

                    return new Response(
                        "This room number already exists in the selected hotel.",
                        { status: 409 }
                    );
                }

                // Pass other database errors to the outer error handler.
                throw error;
            }


            // ==========================================
            // SUCCESSFUL ROOM CREATION
            // ==========================================

            // Redirect to the selected hotel's rooms page
            // Include the hotel ID to display rooms belonging
            // to the hotel where the new room was added.
            // HTTP status 303 instructs the browser to follow
            // the redirect using a GET request.
            return Response.redirect(
                new URL(`/rooms?hotelId=${hotel_id}`, request.url),
                303
            );
        }


        // ==========================================
        // UNSUPPORTED REQUEST METHODS
        // ==========================================

        // Return HTTP status 405 if the request method
        // is neither GET nor POST.
        return new Response("Method Not Allowed", {
            status: 405
        });

    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected errors to the server console
        // for debugging and troubleshooting.
        console.error("Error adding room:", error);

        // Return a generic internal server error response
        // without exposing internal database or server details.
        return new Response("Unable to add room.", {
            status: 500
        });
    }
}