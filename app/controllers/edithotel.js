/*
 * EDIT HOTEL CONTROLLER
 * Handles requests for editing existing hotel records.
 * Allows authorized administrators and staff to update hotel information.
 * Performs authentication, input validation and duplicate hotel checks
 * before saving updated information to the database.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the Edit Hotel page view.
import editHotelView from "../views/edithotel.js";

// Import the required hotel model functions.
import {
    getHotelById,
    updateHotel,
    hotelExists
} from "../models/hotels.js";

// Import hotel form processing and validation utilities.
import {
    readHotelForm,
    validateHotel
} from "../utils/hotelvalidation.js";

// Import authentication and authorization functions.
import {
    getAuthenticatedUser,
    hasManagementAccess
} from "../utils/auth.js";

// Import request origin and ID validation utilities.
import {
    validOrigin,
    validId
} from "../utils/booking.js";


// Handle requests for editing an existing hotel.
export default async function editHotelController(request) {

    try {

        // ==========================================
        // AUTHENTICATION AND AUTHORIZATION
        // ==========================================

        // Verify staff or administrator authentication

        // Retrieve the authenticated user from the current session.
        const user = await getAuthenticatedUser(request);

        // Prevent unauthorized users from editing hotel records.
        if (!hasManagementAccess(user)) {

            return new Response("Forbidden", {
                status: 403
            });

        }


        // ==========================================
        // RETRIEVE AND VALIDATE HOTEL ID
        // ==========================================

        // Retrieve hotel ID

        const url = new URL(request.url);

        // Extract the hotel ID from the URL query parameters
        // and convert it into a numeric value.
        const hotelId = Number(
            url.searchParams.get("id")
        );


        // Ensure the supplied hotel ID is valid.
        if (!validId(hotelId)) {

            return new Response("Invalid hotel ID.", {
                status: 400
            });

        }


        // ==========================================
        // RETRIEVE EXISTING HOTEL
        // ==========================================

        // Retrieve existing hotel

        // Call the hotel model to retrieve the selected hotel record.
        const existingHotel =
            await getHotelById(hotelId);


        // Return a 404 response if the selected hotel does not exist.
        if (!existingHotel) {

            return new Response("Hotel not found.", {
                status: 404
            });

        }


        // ==========================================
        // GET: DISPLAY EDIT HOTEL FORM
        // ==========================================

        // GET: Display edit form

        if (request.method === "GET") {

            // Render the Edit Hotel form with the existing hotel information.
            // Pass the authenticated user and management access flag
            // to display the administration layout.
            return render(

                () => editHotelView(existingHotel),

                true,
                user

            );

        }


        // ==========================================
        // POST: UPDATE HOTEL INFORMATION
        // ==========================================

        // POST: Process updated hotel information

        if (request.method === "POST") {

            // Validate the request origin to help protect against
            // cross-site request forgery (CSRF).
            if (!validOrigin(request)) {

                return new Response("Forbidden", {
                    status: 403
                });

            }


            // Retrieve the submitted hotel form data.
            const formData = await request.formData();

            // Extract and normalize the submitted hotel information
            // using the shared hotel form processing utility.
            const hotel = readHotelForm(formData);


            // ==========================================
            // VALIDATION ERROR HANDLING
            // ==========================================

            // Display form with validation error

            // Reusable helper function for displaying validation errors
            // while preserving the information entered by the user.
            // The default HTTP response status is 400 (Bad Request).
            const showError = (message, status = 400) => {

                const response = render(

                    () => editHotelView(

                        // Combine the existing hotel record with the
                        // submitted values so the form retains user input.
                        {
                            ...existingHotel,
                            ...hotel
                        },

                        // Pass the validation error message to the view.
                        message

                    ),

                    true,
                    user

                );

                // Copy the headers from the original rendered response.
                const headers =
                    new Headers(response.headers);

                // Prevent the browser from caching the error response.
                headers.set("Cache-Control", "no-store");

                // Return the rendered form with the appropriate
                // HTTP error status and response headers.
                return new Response(response.body, {
                    status,
                    headers
                });

            };


            // ==========================================
            // VALIDATE UPDATED HOTEL INFORMATION
            // ==========================================

            // Validate updated hotel information

            // Check the submitted hotel details using the shared
            // hotel validation utility.
            const validationError =
                validateHotel(hotel);

            // Redisplay the editing form if validation fails.
            if (validationError) {

                return showError(validationError);

            }


            // ==========================================
            // CHECK FOR DUPLICATE HOTELS
            // ==========================================

            // Check for duplicate hotel
            // Exclude the current hotel ID

            // Search for another hotel with the same name and location.
            // Excluding the current hotel ID prevents the hotel
            // from being incorrectly identified as a duplicate of itself.
            const duplicate = await hotelExists(

                hotel.hotel_name,

                hotel.location,

                hotelId

            );


            // Return HTTP status 409 (Conflict) if another hotel
            // already exists with the same name and location.
            // Preserve the submitted information in the editing form.
            if (duplicate) {

                return showError(

                    "Another hotel with this name and location already exists.",

                    409

                );

            }


            // ==========================================
            // UPDATE HOTEL IN MYSQL
            // ==========================================

            // Update hotel information

            try {

                // Call the hotel model to save the validated hotel
                // information using the selected hotel's unique ID.
                await updateHotel(hotelId, {

                    ...hotel,

                    // Convert room availability into a numeric value
                    // before storing it in the database.
                    available_rooms:
                        Number(hotel.available_rooms)

                });

            } catch (error) {

                // Handle MySQL duplicate entry errors.
                // This provides additional protection if a duplicate
                // is detected by the database's unique constraint.
                if (error.code === "ER_DUP_ENTRY") {

                    return showError(

                        "Another hotel with this name and location already exists.",

                        409

                    );

                }

                // Pass other database errors to the outer error handler.
                throw error;

            }


            // ==========================================
            // SUCCESSFUL HOTEL UPDATE
            // ==========================================

            // Redirect after successful update

            // Redirect the user to the Hotels management page.
            // HTTP status 303 instructs the browser to follow
            // the redirect using a GET request.
            return new Response(null, {

                status: 303,

                headers: {
                    Location: "/hotels"
                }

            });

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

        // Log unexpected errors to the server console for debugging.
        console.error("Error editing hotel:", error);

        // Return a generic internal server error response
        // without exposing internal database or server details.
        return new Response(
            "Unable to edit hotel.",
            { status: 500 }
        );

    }

}