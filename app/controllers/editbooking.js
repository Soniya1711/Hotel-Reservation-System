/*
 * EDIT BOOKING CONTROLLER
 * Handles requests for editing existing customer reservations.
 * Allows authorized administrators and staff to update customer
 * information and reservation dates.
 * Performs authentication, input validation and booking eligibility
 * checks before saving updated information to the database.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the required booking model functions.
import {
    getBookingById,
    updateBooking
} from "../models/bookings.js";

// Import the Edit Booking page view.
import editBookingView from "../views/editbooking.js";

// Import booking authorization, form processing,
// validation and error handling utilities.
import {
    getBookingManager,
    readBookingForm,
    validateBooking,
    validOrigin,
    validId,
    todayDate,
    bookingError
} from "../utils/booking.js";


// Handle requests for editing an existing reservation.
export default async function editBookingController(request) {

    try {

        // ==========================================
        // AUTHENTICATION AND AUTHORIZATION
        // ==========================================

        // Retrieve the authenticated user with booking management access.
        const user = await getBookingManager(request);

        // Prevent unauthorized users from editing reservations.
        if (!user) {

            return new Response(
                "Access denied.",
                { status: 403 }
            );
        }


        // ==========================================
        // RETRIEVE AND VALIDATE BOOKING ID
        // ==========================================

        // Create a URL object from the incoming request.
        const url = new URL(request.url);

        // Extract the booking ID from the URL query parameters
        // and convert it into a numeric value.
        const bookingId = Number(
            url.searchParams.get("id")
        );

        // Ensure the supplied booking ID is valid.
        if (!validId(bookingId)) {

            return new Response(
                "Invalid booking ID.",
                { status: 400 }
            );
        }


        // ==========================================
        // RETRIEVE EXISTING BOOKING
        // ==========================================

        // Retrieve the selected reservation from the database.
        const booking = await getBookingById(bookingId);

        // Return a 404 response if the reservation does not exist.
        if (!booking) {

            return new Response(
                "Booking not found.",
                { status: 404 }
            );
        }


        // ==========================================
        // CHECK BOOKING ELIGIBILITY
        // ==========================================

        // Allow editing only for pending or confirmed reservations.
        // Prevent editing reservations whose check-in date has passed.
        if (
            !["pending", "confirmed"].includes(booking.status) ||
            booking.check_in_date < todayDate()
        ) {

            return new Response(
                "This booking cannot be edited.",
                { status: 409 }
            );
        }


        // ==========================================
        // GET: DISPLAY EDIT BOOKING FORM
        // ==========================================

        // GET: Display edit form

        if (request.method === "GET") {

            // Render the Edit Booking form with the existing reservation
            // information and the authenticated management user.
            return render(
                () => editBookingView(booking),
                true,
                user
            );
        }


        // ==========================================
        // POST: UPDATE BOOKING INFORMATION
        // ==========================================

        // POST: Update booking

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

            // Extract and normalize the submitted reservation information
            // using the shared booking form processing utility.
            const data = readBookingForm(formData);


            // ==========================================
            // VALIDATE UPDATED BOOKING INFORMATION
            // ==========================================

            // Validate the customer's contact information
            // and the selected reservation dates.
            const error = validateBooking(data);

            // Redisplay the editing form if validation fails.
            // Combine the original booking with the submitted information
            // to preserve the user's input.
            if (error) {

                return render(
                    () => editBookingView(
                        { ...booking, ...data },
                        error
                    ),
                    true,
                    user
                );
            }


            // ==========================================
            // UPDATE BOOKING IN MYSQL
            // ==========================================

            try {

                // Call the booking model to update the reservation.
                // The model checks room availability, recalculates
                // the total price and saves the updated information.
                const updated = await updateBooking(
                    bookingId,
                    data
                );

                // Return HTTP status 409 (Conflict) if the booking
                // could not be updated.
                if (!updated) {

                    return new Response(
                        "Booking could not be updated.",
                        { status: 409 }
                    );
                }


                // ==========================================
                // SUCCESSFUL BOOKING UPDATE
                // ==========================================

                // Redirect the user to the Booking Management page
                // after successfully updating the reservation.
                // HTTP status 303 instructs the browser to follow
                // the redirect using a GET request.
                return Response.redirect(
                    new URL("/bookings", request.url),
                    303
                );

            } catch (error) {

                // Handle errors that occur during the booking update,
                // such as overlapping reservations or unavailable rooms.
                // Preserve the submitted information and display
                // an appropriate error message using the booking utility.
                return render(
                    () => editBookingView(
                        { ...booking, ...data },
                        bookingError(error)
                    ),
                    true,
                    user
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

        // Log unexpected errors to the server console for debugging.
        console.error(error);

        // Return a generic internal server error response
        // without exposing internal database or server details.
        return new Response(
            "Unable to edit booking.",
            { status: 500 }
        );
    }
}