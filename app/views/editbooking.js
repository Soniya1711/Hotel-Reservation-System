import {
    escapeHtml as e,
    todayDate
} from "../utils/booking.js";


export default function editBookingView(
    booking,
    error = ""
) {

    return `

        <section class="booking-page">

            <div class="booking-heading">

                <p>MANAGE RESERVATIONS</p>

                <h1>
                    Edit Booking #${Number(booking.booking_id)}
                </h1>

            </div>

            <div class="booking-edit-card">

                <h2>${e(booking.hotel_name)}</h2>

                <p>
                    ${e(booking.room_type)} Room
                    - ${e(booking.room_number)}
                </p>

                ${error ? `
                    <p class="booking-error">
                        ${e(error)}
                    </p>
                ` : ""}

                <form
                    action="/bookings/edit?id=${Number(booking.booking_id)}"
                    method="POST"
                    id="reservation-form"
                    data-rate="${Number(booking.room_price)}"
                >

                    <div class="booking-field">

                        <label>Customer Name</label>

                        <input
                            type="text"
                            name="customer_name"
                            maxlength="100"
                            value="${e(booking.customer_name)}"
                            required
                        >

                    </div>

                    <div class="booking-field">

                        <label>Email Address</label>

                        <input
                            type="email"
                            name="customer_email"
                            maxlength="190"
                            value="${e(booking.customer_email)}"
                            required
                        >

                    </div>

                    <div class="booking-field">

                        <label>Phone Number</label>

                        <input
                            type="tel"
                            name="customer_phone"
                            maxlength="30"
                            value="${e(booking.customer_phone)}"
                            required
                        >

                    </div>

                    <div class="booking-field">

                        <label>Check-in Date</label>

                        <input
                            type="date"
                            id="check_in_date"
                            name="check_in_date"
                            min="${todayDate()}"
                            value="${e(booking.check_in_date)}"
                            required
                        >

                    </div>

                    <div class="booking-field">

                        <label>Check-out Date</label>

                        <input
                            type="date"
                            id="check_out_date"
                            name="check_out_date"
                            min="${todayDate()}"
                            value="${e(booking.check_out_date)}"
                            required
                        >

                    </div>

                    <div class="booking-summary">

                        <div class="booking-summary-row">

                            <span>Price per night</span>

                            <strong>
                                ${Number(booking.room_price).toFixed(2)}
                            </strong>

                        </div>

                        <div class="booking-summary-row">

                            <span>Number of nights</span>

                            <strong id="booking-nights">0</strong>

                        </div>

                        <div class="booking-total">

                            <span>Updated Total Price</span>

                            <strong id="booking-total">
                                ${Number(booking.price).toFixed(2)}
                            </strong>

                        </div>

                    </div>

                    <div class="booking-form-actions">

                        <a
                            href="/bookings"
                            class="booking-back-btn"
                        >
                            Back
                        </a>

                        <button
                            type="submit"
                            class="booking-submit-btn"
                        >
                            Update Booking
                        </button>

                    </div>

                </form>

            </div>

        </section>

        <script src="/assets/booking.js" defer></script>

    `;
}