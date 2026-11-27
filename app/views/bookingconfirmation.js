// Import the HTML escaping utility to safely display
// reservation information within the generated HTML.
import { escapeHtml as e } from "../utils/booking.js";


/*
 * BOOKING CONFIRMATION VIEW
 * Generates the confirmation page displayed after a successful reservation.
 * Displays the booking status, reservation details, total price
 * and unique booking reference.
 *
 * Parameter:
 * booking: Contains the reservation information retrieved from the database.
 */

export default function bookingConfirmationView(booking) {

    // Generate the HTML structure of the booking confirmation page.
    return `

        <section class="booking-page">

            <!-- Main container for the booking confirmation information. -->
            <div class="booking-confirmation-card">

                <!-- Display a checkmark indicating successful booking submission. -->
                <div class="booking-success-icon">✓</div>

                <h1>Booking Successful!</h1>

                <!-- Inform the customer that their reservation request has been received. -->
                <p>
                    Your reservation request has been received.
                </p>

                <!-- Display the current booking status and apply
                     the corresponding status-specific CSS class. -->
                <span class="booking-status ${e(booking.status)}">
                    ${e(booking.status)}
                </span>

                <!-- =========================================
                     RESERVATION DETAILS
                ========================================= -->

                <!-- Display a summary of the submitted reservation. -->
                <div class="booking-confirmation-details">

                    <!-- Display the name of the selected hotel. -->
                    <p>
                        <strong>Hotel:</strong>
                        ${e(booking.hotel_name)}
                    </p>

                    <!-- Display the reserved room type and room number. -->
                    <p>
                        <strong>Room:</strong>
                        ${e(booking.room_type)}
                        - ${e(booking.room_number)}
                    </p>

                    <!-- Display the customer's scheduled arrival date. -->
                    <p>
                        <strong>Check-in:</strong>
                        ${e(booking.check_in_date)}
                    </p>

                    <!-- Display the customer's scheduled departure date. -->
                    <p>
                        <strong>Check-out:</strong>
                        ${e(booking.check_out_date)}
                    </p>

                    <!-- Convert the stored booking price into a number
                         and display it with two decimal places. -->
                    <p>
                        <strong>Total Price:</strong>
                        ${Number(booking.price).toFixed(2)}
                    </p>

                </div>

                <!-- =========================================
                     BOOKING REFERENCE
                ========================================= -->

                <!-- Display the unique reference associated with the reservation. -->
                <div class="booking-reference">

                    <p>Your Booking Reference</p>

                    <strong>
                        ${e(booking.booking_reference)}
                    </strong>

                    <!-- Remind the customer to save their booking reference
                         for future reservation enquiries. -->
                    <p>
                        Please save this reference for
                        future enquiries.
                    </p>

                </div>

                <!-- Inform the customer that the reservation
                     will be reviewed by hotel staff. -->
                <p>
                    Hotel staff will review your reservation.
                </p>

                <!-- =========================================
                     CUSTOMER NAVIGATION OPTIONS
                ========================================= -->

                <!-- Allow the customer to return to the hotel listing page. -->
                <a
                    href="/hotels"
                    class="booking-primary-btn"
                >
                    Back to Hotels
                </a>

                <!-- Allow the customer to access their personal dashboard
                     and view their existing reservations. -->
                <a
                    href="/customer/dashboard"
                    class="booking-primary-btn"
                >
                    View My Reservations
                </a>
            </div>

        </section>

    `;
}