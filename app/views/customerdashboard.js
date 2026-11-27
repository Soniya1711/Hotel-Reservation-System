// Import the HTML escaping utility to safely display customer
// and reservation information within the generated HTML.
import { escapeHtml as e } from "../utils/booking.js";


/*
 * CUSTOMER DASHBOARD VIEW
 * Generates the personal dashboard for authenticated customers.
 * Displays customer profile information, booking statistics,
 * reservation history and customer support options.
 *
 * Parameters:
 * customer: Contains the authenticated customer's personal information.
 * bookings: Contains the customer's reservation records.
 * statistics: Contains the number of bookings for each reservation status.
 */

export default function customerDashboardView(
    customer,
    bookings = [],
    statistics = {}
) {

    // Generate the customer's initials for the profile avatar.
    // Remove surrounding whitespace, split the full name into individual names,
    // take the first two names and convert their first characters to uppercase.
    const initials = customer.full_name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(name => name.charAt(0).toUpperCase())
        .join("");


    // Generate the complete HTML structure of the customer dashboard.
    return `

        <section class="customer-dashboard-page">

            <!-- Dashboard heading and personalized welcome message. -->
            <div class="customer-dashboard-heading">

                <span>YOUR PERSONAL ACCOUNT</span>

                <!-- Display the authenticated customer's full name. -->
                <h1>
                    Welcome, ${e(customer.full_name)}!
                </h1>

                <p>
                    Manage your personal information
                    and hotel reservations.
                </p>

            </div>


            <!-- Main dashboard layout containing the customer profile
                 and reservation information. -->
            <div class="customer-dashboard-grid">


                <!-- Customer profile -->

                <!-- =========================================
                     CUSTOMER PROFILE SECTION
                ========================================= -->

                <div class="customer-profile-card">

                    <!-- Display the generated customer initials inside the profile avatar. -->
                    <div class="customer-profile-avatar">
                        ${e(initials)}
                    </div>

                    <!-- Display the customer's full name and account type. -->
                    <h2>${e(customer.full_name)}</h2>

                    <p>Customer Account</p>


                    <!-- Display the customer's personal account information. -->
                    <div class="customer-profile-info">

                        <!-- Display the customer's registered full name. -->
                        <div>
                            <span>Full Name</span>
                            <strong>
                                ${e(customer.full_name)}
                            </strong>
                        </div>

                        <!-- Display the customer's registered email address. -->
                        <div>
                            <span>Email Address</span>
                            <strong>
                                ${e(customer.email)}
                            </strong>
                        </div>

                        <!-- Display the customer's registered phone number. -->
                        <div>
                            <span>Phone Number</span>
                            <strong>
                                ${e(customer.phone)}
                            </strong>
                        </div>

                        <!-- Display the Active account status label. -->
                        <div>
                            <span>Account Status</span>
                            <strong class="customer-active-status">
                                Active
                            </strong>
                        </div>

                    </div>


                    <!-- Submit a POST request to terminate the customer session. -->
                    <form
                        action="/customer/logout"
                        method="POST"
                    >

                        <!-- Allow the authenticated customer to sign out. -->
                        <button
                            type="submit"
                            class="customer-logout-btn"
                        >
                            Sign Out
                        </button>

                    </form>

                </div>


                <!-- Dashboard content -->

                <!-- Main dashboard content containing booking statistics,
                     reservation history and customer support. -->
                <div class="customer-dashboard-content">


                    <!-- Booking statistics -->

                    <!-- =========================================
                         CUSTOMER BOOKING STATISTICS
                    ========================================= -->

                    <!-- Display a summary of the customer's reservations.
                         Use zero as the default when a statistic is unavailable. -->
                    <div class="customer-booking-statistics">

                        <!-- Display the total number of customer bookings. -->
                        <div class="customer-stat-card">

                            <span>Total Bookings</span>

                            <strong>
                                ${statistics.total || 0}
                            </strong>

                        </div>

                        <!-- Display the number of bookings awaiting confirmation. -->
                        <div class="customer-stat-card pending-stat">

                            <span>Pending</span>

                            <strong>
                                ${statistics.pending || 0}
                            </strong>

                        </div>

                        <!-- Display the number of confirmed bookings. -->
                        <div class="customer-stat-card confirmed-stat">

                            <span>Confirmed</span>

                            <strong>
                                ${statistics.confirmed || 0}
                            </strong>

                        </div>

                        <!-- Display the number of completed reservations. -->
                        <div class="customer-stat-card completed-stat">

                            <span>Completed</span>

                            <strong>
                                ${statistics.completed || 0}
                            </strong>

                        </div>

                        <!-- Display the number of cancelled reservations. -->
                        <div class="customer-stat-card cancelled-stat">

                            <span>Cancelled</span>

                            <strong>
                                ${statistics.cancelled || 0}
                            </strong>

                        </div>

                    </div>


                    <!-- Customer reservations -->

                    <!-- =========================================
                         CUSTOMER RESERVATION HISTORY
                    ========================================= -->

                    <div class="customer-dashboard-card">

                        <!-- Display the reservation section heading
                             and the total number of retrieved reservations. -->
                        <div class="customer-reservations-heading">

                            <h2>My Reservations</h2>

                            <span>
                                ${bookings.length} reservation(s)
                            </span>

                        </div>


                        <!-- Display an empty-state message when the customer
                             has not made any reservations. -->
                        ${bookings.length === 0 ? `

                            <div class="customer-booking-empty">

                                <h3>No reservations yet</h3>

                                <p>
                                    Explore our hotels and book
                                    your next stay.
                                </p>

                                <!-- Direct customers to the hotel listing page
                                     to explore hotels and make a reservation. -->
                                <a
                                    href="/hotels"
                                    class="customer-dashboard-btn"
                                >
                                    Explore Hotels
                                </a>

                            </div>

                        ` : `

                            <!-- Display the customer's existing reservations. -->
                            <div class="customer-reservations-list">

                                ${bookings.map(booking => {

                                    // Retrieve the room image path from the booking record.
                                    // Use an empty string when no image path is available.
                                    const image = String(
                                        booking.image_path || ""
                                    );

                                    // Check whether the image path begins with an
                                    // allowed local upload path or HTTP/HTTPS prefix.
                                    const validImage =
                                        image.startsWith("/uploads/") ||
                                        image.startsWith("https://") ||
                                        image.startsWith("http://");

                                    // Generate an individual reservation card
                                    // for the current booking record.
                                    return `

                                        <article class="customer-reservation-card">

                                            <!-- Display the room image when its path
                                                 passes the prefix check. -->
                                            ${validImage ? `

                                                <img
                                                    class="customer-reservation-image"
                                                    src="${e(image)}"
                                                    alt="Hotel room"
                                                >

                                            ` : `

                                                <!-- Display a placeholder when no
                                                     accepted image path is available. -->
                                                <div class="customer-reservation-image customer-reservation-placeholder">
                                                    No room image
                                                </div>

                                            `}


                                            <!-- Display the detailed information
                                                 associated with the reservation. -->
                                            <div class="customer-reservation-info">

                                                <!-- Display the hotel name and current booking status. -->
                                                <div class="customer-reservation-top">

                                                    <h3>
                                                        ${e(booking.hotel_name)}
                                                    </h3>

                                                    <!-- Apply a status-specific CSS class
                                                         and display the reservation status. -->
                                                    <span class="booking-status ${e(booking.status)}">
                                                        ${e(booking.status)}
                                                    </span>

                                                </div>


                                                <!-- Display the reserved room type and room number. -->
                                                <p class="customer-reservation-room">

                                                    ${e(booking.room_type)} Room

                                                    &middot;

                                                    Room ${e(booking.room_number)}

                                                </p>


                                                <!-- Display the scheduled check-in and check-out dates. -->
                                                <div class="customer-reservation-dates">

                                                    <!-- Display the customer's scheduled arrival date. -->
                                                    <div>

                                                        <span>Check-in</span>

                                                        <strong>
                                                            ${e(booking.check_in_date)}
                                                        </strong>

                                                    </div>

                                                    <!-- Display the customer's scheduled departure date. -->
                                                    <div>

                                                        <span>Check-out</span>

                                                        <strong>
                                                            ${e(booking.check_out_date)}
                                                        </strong>

                                                    </div>

                                                </div>


                                                <!-- Display the total reservation price.
                                                     Convert the stored value into a number
                                                     and format it with two decimal places. -->
                                                <div class="customer-reservation-price">

                                                    <span>Total Price</span>

                                                    <strong>
                                                        ${Number(booking.price).toFixed(2)}
                                                    </strong>

                                                </div>


                                                <!-- Display the unique booking reference
                                                     used to identify the reservation. -->
                                                <div class="customer-reservation-reference">

                                                    <span>Booking Reference</span>

                                                    <strong>
                                                        ${e(booking.booking_reference)}
                                                    </strong>

                                                </div>

                                            </div>

                                        </article>

                                    `;

                                }).join("")}

                            </div>

                        `}

                    </div>


                    <!-- Customer support -->

                    <!-- =========================================
                         CUSTOMER SUPPORT SECTION
                    ========================================= -->

                    <!-- Provide customers with access to assistance
                         regarding their hotel reservations. -->
                    <div class="customer-dashboard-card">

                        <h2>Customer Support</h2>

                        <p>
                            Need assistance with your reservation?
                            Contact our customer service.
                        </p>

                        <!-- Navigate to the customer service contact page. -->
                        <a
                            href="/contact"
                            class="customer-dashboard-btn"
                        >
                            Contact Customer Service
                        </a>

                    </div>

                </div>

            </div>

        </section>

    `;

}