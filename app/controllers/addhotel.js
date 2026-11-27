/*
 * ADD HOTEL CONTROLLER
 * Handles requests for adding new hotels to the reservation system.
 * Allows authorized administrators and staff to create hotel records.
 * Performs authentication, input validation and duplicate hotel checks
 * before inserting hotel information into the database.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the Add Hotel page view.
import addHotelView from "../views/addhotel.js";

// Import the hotel model functions for creating hotels
// and checking for duplicate hotel records.
import {
    addHotel,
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

// Import the request origin validation utility.
import {
    validOrigin
} from "../utils/booking.js";


// Handle requests for adding a new hotel.
export default async function addHotelController(request) {

    try {

        // ==========================================
        // AUTHENTICATION AND AUTHORIZATION
        // ==========================================

        // Verify staff or administrator authentication

        // Retrieve the authenticated user from the current session.
        const user = await getAuthenticatedUser(request);

        // Prevent unauthorized users from creating hotel records.
        if (!hasManagementAccess(user)) {

            return new Response("Forbidden", {
                status: 403
            });

        }


        // ==========================================
        // REQUEST VALIDATION
        // ==========================================

        // Allow POST requests only

        // Hotel creation modifies the database and must
        // be performed through a POST request.
        if (request.method !== "POST") {

            return new Response("Method Not Allowed", {
                status: 405
            });

        }


        // Protect against cross-site form submissions

        // Validate the request origin to help protect against
        // cross-site request forgery (CSRF).
        if (!validOrigin(request)) {

            return new Response("Forbidden", {
                status: 403
            });

        }


        // ==========================================
        // RETRIEVE HOTEL FORM INFORMATION
        // ==========================================

        // Retrieve submitted hotel information

        const formData = await request.formData();

        // Extract and normalize the submitted hotel information
        // using the shared hotel form processing utility.
        const hotel = readHotelForm(formData);


        // ==========================================
        // VALIDATION ERROR HANDLING
        // ==========================================

        // Display form with validation message

        // Reusable helper function for displaying validation errors
        // while preserving the submitted hotel information.
        // The default HTTP response status is 400 (Bad Request).
        const showError = (message, status = 400) => {

            // Render the Add Hotel form with the error message,
            // submitted hotel values and authenticated management user.
            const response = render(

                () => addHotelView(message, hotel),

                true,
                user

            );

            // Copy the headers from the original rendered response.
            const headers = new Headers(response.headers);

            // Prevent browsers and intermediary caches
            // from storing the validation error response.
            headers.set("Cache-Control", "no-store");

            // Return the rendered form with the appropriate
            // HTTP response status and headers.
            return new Response(response.body, {
                status,
                headers
            });

        };


        // ==========================================
        // VALIDATE HOTEL INFORMATION
        // ==========================================

        // Validate hotel information

        // Check the submitted hotel name, location, star rating,
        // room availability, available date and image URL.
        const validationError = validateHotel(hotel);

        // Redisplay the Add Hotel form if validation fails.
        if (validationError) {

            return showError(validationError);

        }


        // ==========================================
        // CHECK FOR DUPLICATE HOTELS
        // ==========================================

        // Check for duplicate hotel

        // Search the database for an existing hotel
        // with the same hotel name and location.
        const duplicate = await hotelExists(
            hotel.hotel_name,
            hotel.location
        );

        // Prevent duplicate hotel records from being created.
        // Return HTTP status 409 (Conflict) and preserve
        // the submitted information in the form.
        if (duplicate) {

            return showError(

                "A hotel with this name and location already exists.",

                409

            );

        }


        // ==========================================
        // INSERT HOTEL INTO MYSQL
        // ==========================================

        // Insert hotel into database

        try {

            // Call the hotel model to create a new hotel record
            // using the validated hotel information.
            await addHotel({

                ...hotel,

                // Convert room availability into a numeric value
                // before storing it in the database.
                available_rooms:
                    Number(hotel.available_rooms)

            });

        } catch (error) {

            // Handle database-level duplicate protection

            // Handle MySQL duplicate entry errors.
            // The database's unique constraint provides additional
            // protection against duplicate hotel records,
            // including simultaneous hotel creation requests.
            if (error.code === "ER_DUP_ENTRY") {

                return showError(

                    "A hotel with this name and location already exists.",

                    409

                );

            }

            // Pass other database errors to the outer error handler.
            throw error;

        }


        // ==========================================
        // SUCCESSFUL HOTEL CREATION
        // ==========================================

        // Redirect after successful insertion

        // Redirect the user to the Hotels management page
        // after successfully creating the new hotel.
        // HTTP status 303 instructs the browser to follow
        // the redirect using a GET request.
        return new Response(null, {

            status: 303,

            headers: {
                Location: "/hotels"
            }

        });


    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected errors to the server console
        // for debugging and troubleshooting.
        console.error("Error adding hotel:", error);

        // Return a generic internal server error response
        // without exposing internal database or server details.
        return new Response(
            "Unable to add hotel.",
            { status: 500 }
        );

    }

}