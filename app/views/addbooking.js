// Import the HTML escaping utility to safely display dynamic information
// and the date utility to determine the earliest allowed reservation date.
import {
    escapeHtml as e,
    todayDate
} from "../utils/booking.js";


/*
 * ADD BOOKING VIEW
 * Generates the reservation form that allows authenticated customers
 * to book a selected hotel room.
 * Displays room information, customer details, reservation dates
 * and a dynamically calculated booking summary.
 *
 * Parameters:
 * room: Contains the selected room and associated hotel information.
 * error: Contains an error message if the booking submission fails.
 * values: Contains customer information and previously selected dates.
 */

export default function addBookingView(
    room,
    error = "",
    values = {}
) {

    // Convert the room price into a numeric value for price calculations.
    const rate = Number(room.room_price);

    // Retrieve the room image path and use an empty string if it is missing.
    const image = String(room.image_path ?? "");

    // Check whether the image path begins with an accepted
    // local upload path, HTTPS or HTTP prefix.
    const validImage =
        image.startsWith("/uploads/") ||
        image.startsWith("https://") ||
        image.startsWith("http://");

    // Generate the complete HTML structure of the reservation page.
    return `

        <section class="booking-page">

            <!-- Booking page heading and introductory information. -->
            <div class="booking-heading">
                <p>RESERVE YOUR STAY</p>
                <h1>Book Your Room</h1>
                <p>Complete your reservation details.</p>
            </div>

            <!-- Main layout containing room information and the reservation form. -->
            <div class="booking-layout">

                <!-- =========================================
                     SELECTED ROOM INFORMATION
                ========================================= -->

                <div class="booking-room-card">

                    <!-- Display the room image when its path passes the prefix check.
                         Otherwise, display an image placeholder. -->
                    ${validImage ? `
                        <img
                            class="booking-room-image"
                            src="${e(image)}"
                            alt="Hotel room"
                        >
                    ` : `
                        <div class="booking-no-image">
                            No room image
                        </div>
                    `}

                    <!-- Display detailed information about the selected room. -->
                    <div class="booking-room-info">

                        <!-- Display the name of the hotel associated with the room. -->
                        <p class="booking-hotel-name">
                            ${e(room.hotel_name)}
                        </p>

                        <!-- Display the selected room type. -->
                        <h2>${e(room.room_type)} Room</h2>

                        <!-- Display the room number. -->
                        <p>
                            Room Number:
                            ${e(room.room_number)}
                        </p>

                        <!-- Display the maximum guest capacity of the room. -->
                        <p>
                            Capacity:
                            ${Number(room.capacity)} Guests
                        </p>

                        <!-- Display the room price per night with two decimal places. -->
                        <h3>${rate.toFixed(2)} / night</h3>

                    </div>

                </div>


                <!-- =========================================
                     CUSTOMER RESERVATION FORM
                ========================================= -->

                <div class="booking-form-card">

                    <!-- Display an error message when the booking submission fails.
                         Escape the message before inserting it into the HTML. -->
                    ${error ? `
                        <p class="booking-error">
                            ${e(error)}
                        </p>
                    ` : ""}

                    <!-- Submit reservation information using a POST request.
                         Store the nightly room price in the data-rate attribute
                         for client-side booking price calculations. -->
                    <form
                        action="/bookings/add"
                        method="POST"
                        id="reservation-form"
                        data-rate="${rate}"
                    >

                        <!-- Include the selected room ID to identify
                             the room associated with the reservation. -->
                        <input
                            type="hidden"
                            name="room_id"
                            value="${Number(room.room_id)}"
                        >

                       <!-- =========================================
                            CUSTOMER PERSONAL INFORMATION
                       ========================================= -->

                       <h2>Personal Information</h2>

                        <!-- Inform customers that their personal information
                             is automatically retrieved from their account. -->
                        <p class="booking-account-note">
                            Your personal information has been retrieved
                            from your customer account.
                        </p>

                        <!-- Display the customer's full name. -->
                        <div class="booking-field">

                            <label for="customer_name">Full Name</label>

                            <!-- Populate the name from the customer account.
                                 The readonly attribute prevents editing through this field. -->
                            <input
                                type="text"
                                id="customer_name"
                                name="customer_name"
                                value="${e(values.customer_name || "")}"
                                readonly
                                required
                            >

                        </div>

                    <!-- Display the customer's registered email address. -->
                    <div class="booking-field">

                        <label for="customer_email">Email Address</label>

                        <!-- Populate the email address from the customer account
                             and prevent editing through the reservation form. -->
                        <input
                            type="email"
                            id="customer_email"
                            name="customer_email"
                            value="${e(values.customer_email || "")}"
                            readonly
                            required
                        >

                </div>

                <!-- Display the customer's registered phone number. -->
                <div class="booking-field">

                    <label for="customer_phone">Phone Number</label>

                    <!-- Populate the phone number from the customer account
                         and prevent editing through the reservation form. -->
                    <input
                        type="tel"
                        id="customer_phone"
                        name="customer_phone"
                        value="${e(values.customer_phone || "")}"
                        readonly
                        required
                    >

                </div> 





                        <!-- =========================================
                             RESERVATION DETAILS
                        ========================================= -->

                        <h2>Reservation Details</h2>

                        <!-- Check-in date selection field. -->
                        <div class="booking-field">

                            <label>Check-in Date</label>

                            <!-- Set today's date as the earliest selectable check-in date.
                                 Preserve the previously selected date if submission fails. -->
                            <input
                            type="date"
                            name="check_in_date"
                            id="check_in_date"
                            min="${todayDate()}"
                            value="${e(values.check_in_date || "")}"
                            required
>

                        </div>

                        <!-- Check-out date selection field. -->
                        <div class="booking-field">

                            <label>Check-out Date</label>

                            <!-- Initially set today's date as the minimum check-out date.
                                 The booking JavaScript updates this minimum according
                                 to the selected check-in date.
                                 Preserve the previously selected check-out date. -->
                            <input
                                type="date"
                                name="check_out_date"
                                id="check_out_date"
                                min="${todayDate()}"
                                value="${e(values.check_out_date || "")}"
                                required
                            >

                        </div>


                        <!-- =========================================
                             BOOKING PRICE SUMMARY
                        ========================================= -->

                        <!-- Display the nightly rate, number of nights
                             and calculated total reservation price. -->
                        <div class="booking-summary">

                            <h3>Booking Summary</h3>

                            <!-- Display the room price per night with two decimal places. -->
                            <div class="booking-summary-row">
                                <span>Price per night</span>
                                <strong>${rate.toFixed(2)}</strong>
                            </div>

                            <!-- Initialize the number of nights to zero.
                                 The booking JavaScript updates this value
                                 when the reservation dates are selected. -->
                            <div class="booking-summary-row">
                                <span>Number of nights</span>
                                <strong id="booking-nights">0</strong>
                            </div>

                            <!-- Initialize the displayed total price to 0.00.
                                 The booking JavaScript calculates and updates
                                 the estimated total based on the selected dates. -->
                            <div class="booking-total">
                                <span>Total Price</span>
                                <strong id="booking-total">0.00</strong>
                            </div>

                        </div>

                        <!-- =========================================
                             FORM SUBMISSION AND NAVIGATION
                        ========================================= -->

                        <div class="booking-form-actions">

                            <!-- Return to the room listing page for the selected hotel
                                 without submitting the reservation form. -->
                            <a
                                href="/rooms?hotelId=${Number(room.hotel_id)}"
                                class="booking-back-btn"
                            >
                                Back to Rooms
                            </a>

                            <!-- Submit the reservation form for server-side
                                 validation and booking creation. -->
                            <button
                                type="submit"
                                class="booking-submit-btn"
                            >
                                Submit Booking
                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </section>

        <!-- Load the client-side JavaScript responsible for updating
             the minimum check-out date, number of nights and total price.
             The defer attribute allows the HTML document to be parsed
             before the script executes. -->
        <script src="/assets/booking.js" defer></script>

    `;
}