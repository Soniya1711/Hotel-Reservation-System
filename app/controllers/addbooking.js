/*
 * ADD BOOKING CONTROLLER
 * Handles requests for creating new customer reservations.
 * Requires customer authentication and automatically retrieves
 * customer information from the authenticated account.
 * Performs room validation, booking validation and reservation creation.
 * Redirects customers to the booking confirmation page after success.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the Add Booking page view.
import addBookingView from "../views/addbooking.js";

// Import the booking model functions for creating reservations
// and retrieving room information.
import {
    createBooking,
    getBookingRoom
} from "../models/bookings.js";

// Import booking form processing, validation
// and error handling utilities.
import {
    readBookingForm,
    validateBooking,
    validOrigin,
    validId,
    bookingError
} from "../utils/booking.js";

// Import staff authentication and authorization functions.
import {
    getAuthenticatedUser,
    hasManagementAccess
} from "../utils/auth.js";

// Import the customer authentication utility.
import {
    getAuthenticatedCustomer
} from "../utils/customerauth.js";


// Handle requests for creating a new customer reservation.
export default async function addBookingController(request) {

    try {

        // ==========================================
        // MANAGEMENT ACCESS RESTRICTION
        // ==========================================

        // Create a URL object to access request query parameters.
        const url = new URL(request.url);

        // Retrieve the authenticated staff or administrator.
        const user = await getAuthenticatedUser(request);

        // Determine whether the authenticated user has management access.
        const canManage =
            user ? hasManagementAccess(user) : false;

        // Prevent staff from making customer bookings

        // Require management users to log out before
        // making a reservation through the customer interface.
        if (canManage) {

            return new Response(
                "Please log out of the management portal to make a customer booking.",
                { status: 403 }
            );

        }


        // ==========================================
        // CUSTOMER AUTHENTICATION
        // ==========================================

        // Retrieve authenticated customer

        // Retrieve the customer associated with the current session.
        const customer =
            await getAuthenticatedCustomer(request);


        // Require customer authentication

        // Redirect unauthenticated customers to the customer login page.
        if (!customer) {

            // Retrieve the selected room ID from the URL.
            const roomId = Number(
                url.searchParams.get("roomId")
            );

            // Determine where the customer should be redirected
            // after successfully signing in.
            // Use the Hotels page if the room ID is invalid.
            const next = validId(roomId)
                ? `/bookings/add?roomId=${roomId}`
                : "/hotels";

            return new Response(null, {

                // HTTP status 303 instructs the browser
                // to follow the redirect using a GET request.
                status: 303,

                headers: {

                    // Encode the destination so it can safely
                    // be included in the login URL query parameter.
                    "Location":
                        `/customer/login?next=${encodeURIComponent(next)}`,

                    // Prevent caching of the authentication redirect.
                    "Cache-Control": "no-store"
                }

            });

        }


        // ==========================================
        // RETRIEVE CUSTOMER ACCOUNT INFORMATION
        // ==========================================

        // Automatically retrieve customer information

        // Use the authenticated customer's account information
        // instead of relying on manually submitted personal details.
        const customerDetails = {

            // Associate the reservation with the customer's unique ID.
            customer_id: customer.customer_id,

            // Retrieve the customer's registered full name.
            customer_name: customer.full_name,

            // Retrieve the customer's registered email address.
            customer_email: customer.email,

            // Retrieve the customer's registered telephone number.
            customer_phone: customer.phone

        };


        // ==========================================
        // BOOKING FORM RENDERING
        // ==========================================

        // Render booking form

        // Reusable helper function for displaying the booking form
        // with room information, customer details, optional error
        // messages and previously submitted form values.
        const showPage = (room, error = "", values = {}) => {

            const response = render(

                () => addBookingView(
                    room,
                    error,

                    // Combine submitted values with authenticated
                    // customer information.
                    // Customer account details take priority over
                    // any matching values submitted through the form.
                    {
                        ...values,
                        ...customerDetails
                    }
                ),

                // Disable the administration layout.
                false,

                // No staff or administrator information is required.
                null,

                // Pass the authenticated customer to the renderer
                // to display the appropriate customer navigation.
                customer

            );

            // Prevent browsers and intermediary caches from storing
            // pages containing private customer information.
            response.headers.set(
                "Cache-Control",
                "no-store"
            );

            // Return the rendered booking form.
            return response;

        };


        // ==========================================
        // GET: DISPLAY BOOKING FORM
        // ==========================================

        // GET: Display booking form

        if (request.method === "GET") {

            // Retrieve the selected room ID from the URL
            // and convert it into a numeric value.
            const roomId = Number(
                url.searchParams.get("roomId")
            );

            // Ensure the supplied room ID is valid.
            if (!validId(roomId)) {

                return new Response(
                    "Invalid room ID.",
                    { status: 400 }
                );

            }

            // Retrieve the selected room information from the database.
            const room = await getBookingRoom(roomId);

            // Return HTTP status 404 if the selected room does not exist.
            if (!room) {

                return new Response(
                    "Room not found.",
                    { status: 404 }
                );

            }

            // Check whether the room is marked as available.
            // Return HTTP status 409 if the room is unavailable.
            if (Number(room.is_available) !== 1) {

                return new Response(
                    "Room is unavailable.",
                    { status: 409 }
                );

            }

            // Display the booking form with the selected room
            // and authenticated customer's personal information.
            return showPage(room);

        }


        // ==========================================
        // POST: PROCESS BOOKING FORM
        // ==========================================

        // POST: Save booking

        if (request.method === "POST") {

            // Validate the request origin to help protect against
            // cross-site request forgery (CSRF).
            if (!validOrigin(request)) {

                return new Response(
                    "Forbidden",
                    { status: 403 }
                );

            }

            // Retrieve the submitted booking form data.
            const formData = await request.formData();

            // Extract the selected room ID from the submitted form.
            const room_id = Number(
                formData.get("room_id")
            );

            // Validate the submitted room ID before accessing the database.
            if (!validId(room_id)) {

                return new Response(
                    "Invalid room ID.",
                    { status: 400 }
                );

            }

            // Retrieve the room associated with the submitted room ID.
            const room = await getBookingRoom(room_id);

            // Prevent reservation creation if the room does not exist.
            if (!room) {

                return new Response(
                    "Room not found.",
                    { status: 404 }
                );

            }


            // ==========================================
            // PREPARE BOOKING INFORMATION
            // ==========================================

            // Use authenticated account information

            // Create a booking object containing the selected room,
            // submitted reservation information and authenticated
            // customer account details.
            const booking = {

                room_id,

                // Extract the submitted booking form information.
                ...readBookingForm(formData),

                // Override submitted personal information with
                // verified information from the authenticated account.
                ...customerDetails

            };


            // ==========================================
            // VALIDATE BOOKING INFORMATION
            // ==========================================

            // Validate booking information

            // Validate customer contact information,
            // check-in date and check-out date.
            const error = validateBooking(booking);

            // Redisplay the booking form if validation fails.
            // Preserve the submitted reservation information
            // and display the appropriate validation message.
            if (error) {

                return showPage(
                    room,
                    error,
                    booking
                );

            }


            // ==========================================
            // CREATE RESERVATION IN MYSQL
            // ==========================================

            // Create reservation

            try {

                // Call the booking model to create the reservation.
                // The model checks room availability for the selected dates,
                // calculates the total reservation price and saves the booking.
                // Retrieve the unique reference generated for the reservation.
                const reference =
                    await createBooking(booking);


                // ==========================================
                // SUCCESSFUL BOOKING CREATION
                // ==========================================

                // Redirect the customer to the booking confirmation page
                // using the newly generated booking reference.
                return Response.redirect(

                    new URL(

                        // Encode the booking reference for safe inclusion
                        // in the confirmation page URL.
                        `/bookings/confirmation?reference=${encodeURIComponent(reference)}`,
                        request.url
                    ),

                    // HTTP status 303 instructs the browser
                    // to follow the redirect using a GET request.
                    303

                );

            } catch (error) {

                // Handle reservation creation errors, such as
                // overlapping reservations or unavailable rooms.
                // Preserve the submitted booking information
                // and display an appropriate error message.
                return showPage(
                    room,
                    bookingError(error),
                    booking
                );

            }

        }


        // ==========================================
        // UNSUPPORTED REQUEST METHODS
        // ==========================================

        // Return HTTP status 405 if the request method
        // is neither GET nor POST.
        return new Response(
            "Method not allowed.",
            { status: 405 }
        );


    } catch (error) {

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        // Log unexpected booking errors to the server console
        // for debugging and troubleshooting.
        console.error("Booking Error:", error);

        // Return a generic internal server error response
        // without exposing sensitive database or server details.
        return new Response(
            "Internal Server Error",
            { status: 500 }
        );

    }

}