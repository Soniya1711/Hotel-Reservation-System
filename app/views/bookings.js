// Import the HTML escaping utility to safely display customer
// and booking information within the generated HTML.
import { escapeHtml as e } from "../utils/booking.js";


/*
 * BOOKING MANAGEMENT VIEW
 * Generates the booking management page for Admin and Staff users.
 * Displays booking statistics, search and filter controls,
 * reservation details and booking management actions.
 *
 * Parameters:
 * bookings: Contains the reservation records retrieved from the database.
 * filters: Contains the current search and status filter selections.
 * statistics: Contains the total number of bookings for each status.
 */

export default function bookingsView(
    bookings,
    filters = {},
    statistics = {}
) {

    // Define the supported booking statuses used in the filter dropdown.
    const statuses = [
        "pending",
        "confirmed",
        "cancelled",
        "completed"
    ];

    // Generate the complete HTML structure of the booking management page.
    return `

        <section class="booking-page">

            <!-- Page heading and introductory information. -->
            <div class="booking-heading">

                <p>ADMIN / STAFF PORTAL</p>

                <h1>Booking Management</h1>

                <p>
                    View and manage customer reservations.
                </p>

            </div>


            <!-- Dashboard Statistics -->

            <!-- Display clickable statistics cards that allow management
                 users to filter reservations according to their status.
                 Use zero when a statistic is unavailable. -->
            <div class="booking-statistics">

                <!-- Display all bookings when no status filter is applied.
                     Highlight the card when no status is selected. -->
                <a href="/bookings"
                   class="booking-stat-card ${!filters.status ? "active-stat" : ""}">

                    <span>Total Bookings</span>

                    <h3>${statistics.total ?? 0}</h3>

                </a>


                <!-- Display and filter bookings awaiting confirmation. -->
                <a href="/bookings?status=pending"
                   class="booking-stat-card ${filters.status === "pending" ? "active-stat" : ""}">

                    <span>Pending</span>

                    <h3 class="pending-text">
                        ${statistics.pending ?? 0}
                    </h3>

                </a>


                <!-- Display and filter confirmed reservations. -->
                <a href="/bookings?status=confirmed"
                   class="booking-stat-card ${filters.status === "confirmed" ? "active-stat" : ""}">

                    <span>Confirmed</span>

                    <h3 class="confirmed-text">
                        ${statistics.confirmed ?? 0}
                    </h3>

                </a>


                <!-- Display and filter cancelled reservations. -->
                <a href="/bookings?status=cancelled"
                   class="booking-stat-card ${filters.status === "cancelled" ? "active-stat" : ""}">

                    <span>Cancelled</span>

                    <h3 class="cancelled-text">
                        ${statistics.cancelled ?? 0}
                    </h3>

                </a>


                <!-- Display and filter completed reservations. -->
                <a href="/bookings?status=completed"
                   class="booking-stat-card ${filters.status === "completed" ? "active-stat" : ""}">

                    <span>Completed</span>

                    <h3 class="completed-text">
                        ${statistics.completed ?? 0}
                    </h3>

                </a>

            </div>

            <!-- Search and Filter -->

            <!-- Submit search and filter selections using a GET request,
                 allowing the selected values to appear in the URL. -->
            <form
                action="/bookings"
                method="GET"
                class="booking-filters"
            >

                <!-- Search reservations by customer, hotel, room or booking reference.
                     Preserve the current search value after submission. -->
                <input
                    type="search"
                    name="search"
                    placeholder="Search customer, hotel, room or reference..."
                    value="${e(filters.search)}"
                >

                <!-- Filter reservations according to their booking status. -->
                <select name="status">

                    <!-- Display reservations regardless of their status. -->
                    <option value="">All Statuses</option>

                    <!-- Generate status options dynamically from the statuses array.
                         Preserve the selected status and capitalize its first letter. -->
                    ${statuses.map(status => `

                        <option
                            value="${status}"
                            ${filters.status === status
                                ? "selected" : ""}
                        >
                            ${status.charAt(0).toUpperCase()
                                + status.slice(1)}
                        </option>

                    `).join("")}

                </select>

                <!-- Submit the search and selected status filter. -->
                <button class="booking-submit-btn">
                    Filter
                </button>

                <!-- Clear the current search and filter selections. -->
                <a
                    href="/bookings"
                    class="booking-back-btn"
                >
                    Clear
                </a>

            </form>


            <!-- =========================================
                 BOOKING MANAGEMENT TABLE
            ========================================= -->

            <!-- Container for displaying reservation records in a table. -->
            <div class="booking-table-wrapper">

                <!-- Display the number of reservations in the current results. -->
                <h2>
                    All Reservations (${bookings.length})
                </h2>

                <table class="booking-table">

                    <!-- Define the column headings for the reservation table. -->
                    <thead>

                        <tr>
                            <th>ID</th>
                            <th>Customer</th>
                            <th>Hotel / Room</th>
                            <th>Check-in</th>
                            <th>Check-out</th>
                            <th>Total Price</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>

                    </thead>

                    <!-- Display the retrieved reservation records. -->
                    <tbody>

                        <!-- Display an empty-state message when no bookings are found. -->
                        ${bookings.length === 0 ? `

                            <tr>
                                <td colspan="8">
                                    No bookings found.
                                </td>
                            </tr>

                        ` : bookings.map(booking => {

                            // Convert the booking ID into a number
                            // before including it in links and form values.
                            const id =
                                Number(booking.booking_id);

                            // Determine whether editing and cancellation actions
                            // should be displayed for the current booking status.
                            // Only pending and confirmed bookings qualify.
                            const editable =
                                booking.status === "pending" ||
                                booking.status === "confirmed";

                            // Generate an individual table row for each reservation.
                            return `

                                <tr>

                                    <!-- Display the unique booking ID. -->
                                    <td>#${id}</td>

                                    <!-- Display the customer's personal
                                         and contact information. -->
                                    <td>

                                        <strong>
                                            ${e(booking.customer_name)}
                                        </strong>

                                        <small>
                                            ${e(booking.customer_email)}
                                        </small>

                                        <small>
                                            ${e(booking.customer_phone)}
                                        </small>

                                    </td>

                                    <!-- Display the hotel name, room type
                                         and reserved room number. -->
                                    <td>

                                        <strong>
                                            ${e(booking.hotel_name)}
                                        </strong>

                                        <small>
                                            ${e(booking.room_type)}
                                            - ${e(booking.room_number)}
                                        </small>

                                    </td>

                                    <!-- Display the scheduled check-in date. -->
                                    <td>
                                        ${e(booking.check_in_date)}
                                    </td>

                                    <!-- Display the scheduled check-out date. -->
                                    <td>
                                        ${e(booking.check_out_date)}
                                    </td>

                                    <!-- Convert the booking price into a number
                                         and display it with two decimal places. -->
                                    <td>
                                        ${Number(booking.price).toFixed(2)}
                                    </td>

                                    <!-- Display the current booking status
                                         using the corresponding CSS class. -->
                                    <td>

                                        <span class="booking-status ${e(booking.status)}">
                                            ${e(booking.status)}
                                        </span>

                                    </td>

                                    <!-- =========================================
                                         BOOKING MANAGEMENT ACTIONS
                                    ========================================= -->

                                    <td>

                                        <!-- Display available management actions
                                             according to the current booking status. -->
                                        <div class="booking-actions">

                                            <!-- Display the Edit button for
                                                 pending and confirmed bookings. -->
                                            ${editable ? `

                                                <!-- Navigate to the Edit Booking page
                                                     using the selected booking ID. -->
                                                <a
                                                    href="/bookings/edit?id=${id}"
                                                    class="booking-edit-btn"
                                                >
                                                    Edit
                                                </a>

                                            ` : ""}


                                            <!-- =========================================
                                                 CONFIRM BOOKING
                                            ========================================= -->

                                            <!-- Display the confirmation action
                                                 only for pending reservations. -->
                                            ${booking.status === "pending" ? `

                                                <!-- Submit a POST request to update
                                                     the booking status to confirmed. -->
                                                <form
                                                    action="/bookings/status"
                                                    method="POST"
                                                >

                                                    <!-- Identify the booking to update. -->
                                                    <input
                                                        type="hidden"
                                                        name="booking_id"
                                                        value="${id}"
                                                    >

                                                    <!-- Specify the requested new booking status. -->
                                                    <input
                                                        type="hidden"
                                                        name="status"
                                                        value="confirmed"
                                                    >

                                                    <!-- Submit the booking confirmation request. -->
                                                    <button
                                                        class="booking-confirm-btn"
                                                    >
                                                        Confirm
                                                    </button>

                                                </form>

                                            ` : ""}


                                            <!-- =========================================
                                                 COMPLETE BOOKING
                                            ========================================= -->

                                            <!-- Display the completion action
                                                 only for confirmed reservations. -->
                                            ${booking.status === "confirmed" ? `

                                                <!-- Submit a POST request to update
                                                     the booking status to completed.
                                                     The server handles status transition validation. -->
                                                <form
                                                    action="/bookings/status"
                                                    method="POST"
                                                >

                                                    <!-- Identify the booking to update. -->
                                                    <input
                                                        type="hidden"
                                                        name="booking_id"
                                                        value="${id}"
                                                    >

                                                    <!-- Specify completed as the requested status. -->
                                                    <input
                                                        type="hidden"
                                                        name="status"
                                                        value="completed"
                                                    >

                                                    <!-- Submit the booking completion request. -->
                                                    <button
                                                        class="booking-primary-btn"
                                                    >
                                                        Complete
                                                    </button>

                                                </form>

                                            ` : ""}


                                            <!-- =========================================
                                                 CANCEL BOOKING
                                            ========================================= -->

                                            <!-- Display the cancellation action
                                                 for pending and confirmed bookings. -->
                                            ${editable ? `

                                                <!-- Submit a POST request to cancel the booking.
                                                     Ask the user for confirmation before submission
                                                     to prevent accidental cancellations. -->
                                                <form
                                                    action="/bookings/cancel"
                                                    method="POST"
                                                    onsubmit="return confirm('Cancel this booking?')"
                                                >

                                                    <!-- Identify the booking to cancel. -->
                                                    <input
                                                        type="hidden"
                                                        name="booking_id"
                                                        value="${id}"
                                                    >

                                                    <!-- Submit the booking cancellation request. -->
                                                    <button
                                                        class="booking-cancel-btn"
                                                    >
                                                        Cancel
                                                    </button>

                                                </form>

                                            ` : ""}

                                            <!-- Display a message when no management
                                                 actions are available for the booking.
                                                 This applies to cancelled and completed bookings. -->
                                            ${!editable ? `
                                                <small>No actions</small>
                                            ` : ""}

                                        </div>

                                    </td>

                                </tr>

                            `;

                        }).join("")}

                    </tbody>

                </table>

            </div>

        </section>

    `;
}