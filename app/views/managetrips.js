// Import the HTML escaping utility to safely display booking information
// and error messages within the generated HTML.
import { escapeHtml } from "../utils/booking.js";

/*
 * MANAGE TRIPS VIEW
 * Generates the page that allows customers to find their reservations
 * using their booking reference and email address.
 *
 * Parameters:
 * booking: Contains the retrieved reservation information, if available.
 * error: Contains an error message if the booking lookup fails.
 */

export default function manageTripsView(
    booking = null,
    error = ""
) {

    // Generate the HTML structure of the Manage Your Trips page.
    return `
        <section class="support-page">

            <!-- Page heading and introductory information. -->
            <div class="support-heading">

                <span>YOUR RESERVATIONS</span>

                <h1>Manage Your Trips</h1>

                <p>
                    Find your reservation and view your booking status.
                </p>

            </div>

            <!-- =========================================
                 BOOKING SEARCH SECTION
            ========================================= -->

            <!-- Display the form used to search for an existing reservation. -->
            <div class="support-card trip-search-card">

                <h2>Find Your Booking</h2>

                <!-- Explain the information required to retrieve a reservation. -->
                <p>
                    Enter your booking reference and the email
                    address used when making your reservation.
                </p>

                <!-- Display an error message only when an error exists.
                     Escape the message before inserting it into the HTML. -->
                ${error ? `
                    <div class="booking-error" role="alert">
                        ${escapeHtml(error)}
                    </div>
                ` : ""}

                <!-- Submit the booking lookup information using a POST request. -->
                <form action="/manage-trips" method="POST"
                      class="trip-search-form">

                    <!-- Booking reference input field. -->
                    <div class="form-group">

                        <label for="reference">
                            Booking Reference
                        </label>

                        <!-- Require a booking reference with a maximum
                             length of 36 characters. -->
                        <input
                            type="text"
                            id="reference"
                            name="reference"
                            placeholder="Enter your booking reference"
                            maxlength="36"
                            required
                        >

                    </div>

                    <!-- Customer email address input field. -->
                    <div class="form-group">

                        <label for="email">
                            Email Address
                        </label>

                        <!-- Require an email address and enable
                             built-in browser email format validation. -->
                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter your booking email"
                            maxlength="190"
                            required
                        >

                    </div>

                    <!-- Submit the form to search for a matching reservation. -->
                    <button type="submit" class="support-btn">
                        Find My Booking &rarr;
                    </button>

                </form>

                <!-- Inform customers where to find their booking reference. -->
                <p class="trip-note">
                    Your booking reference is displayed on your
                    booking confirmation page.
                </p>

            </div>

            <!-- =========================================
                 BOOKING SEARCH RESULT
            ========================================= -->

            <!-- Display reservation details only when a matching booking is available. -->
            ${booking ? `

                <div class="support-card trip-result">

                    <!-- Display the reservation heading and current booking status. -->
                    <div class="trip-result-heading">

                        <h2>Your Reservation</h2>

                        <!-- Apply a status-specific CSS class and display
                             the current reservation status. -->
                        <span class="booking-status
                            ${escapeHtml(booking.status)}">

                            ${escapeHtml(booking.status)}

                        </span>

                    </div>

                    <!-- Display the hotel name and location associated with the booking. -->
                    <h3>${escapeHtml(booking.hotel_name)}</h3>

                    <p>${escapeHtml(booking.location)}</p>

                    <!-- =========================================
                         RESERVATION DETAILS
                    ========================================= -->

                    <!-- Arrange customer, room and reservation information in a grid. -->
                    <div class="trip-details-grid">

                        <!-- Display the name of the customer who made the reservation. -->
                        <div class="trip-detail">
                            <span>Customer Name</span>
                            <strong>
                                ${escapeHtml(booking.customer_name)}
                            </strong>
                        </div>

                        <!-- Display the reserved room type. -->
                        <div class="trip-detail">
                            <span>Room Type</span>
                            <strong>
                                ${escapeHtml(booking.room_type)}
                            </strong>
                        </div>

                        <!-- Display the room number associated with the reservation. -->
                        <div class="trip-detail">
                            <span>Room Number</span>
                            <strong>
                                ${escapeHtml(booking.room_number)}
                            </strong>
                        </div>

                        <!-- Display the scheduled arrival date. -->
                        <div class="trip-detail">
                            <span>Check-in Date</span>
                            <strong>
                                ${escapeHtml(booking.check_in_date)}
                            </strong>
                        </div>

                        <!-- Display the scheduled departure date. -->
                        <div class="trip-detail">
                            <span>Check-out Date</span>
                            <strong>
                                ${escapeHtml(booking.check_out_date)}
                            </strong>
                        </div>

                        <!-- Convert the stored booking price to a number
                             and display it with two decimal places. -->
                        <div class="trip-detail">
                            <span>Total Price</span>
                            <strong>
                                ${Number(booking.price).toFixed(2)}
                            </strong>
                        </div>

                    </div>

                    <!-- Display the unique reference associated with the reservation. -->
                    <div class="trip-reference">

                        <span>Booking Reference</span>

                        <strong>
                            ${escapeHtml(booking.booking_reference)}
                        </strong>

                    </div>

                    <!-- =========================================
                         CUSTOMER SUPPORT
                    ========================================= -->

                    <!-- Inform customers about support for reservation changes
                         and cancellation requests. -->
                    <p>
                        Need to change or cancel your reservation?
                    </p>

                    <!-- Provide access to the customer service contact page. -->
                    <a href="/contact" class="support-btn">
                        Customer Support
                    </a>

                </div>

            ` : ""}

        </section>
    `;
}