import { escapeHtml as e } from "../utils/booking.js";

export default function dashboardView(stats, user) {

    return `

    <section class="dashboard-page">

        <div class="dashboard-welcome">

            <div>
                <span class="dashboard-eyebrow">
                    MANAGEMENT OVERVIEW
                </span>

                <h1>
                    Welcome,
                    ${e(user?.FullName || user?.Username || "Staff")}!
                </h1>

                <p>
                    Monitor and manage your hotels, rooms
                    and reservations in one place.
                </p>
            </div>

            <span class="dashboard-role">
                ${e(user?.Role || "Staff")}
            </span>

        </div>

        <!-- Statistics Cards -->

        <div class="dashboard-stats">

            <div class="dashboard-stat-card stat-blue">
                <p>Total Hotels</p>
                <h2>${stats.totalHotels}</h2>
                <a href="/hotels">Manage Hotels &rarr;</a>
            </div>

            <div class="dashboard-stat-card stat-green">
                <p>Total Rooms</p>
                <h2>${stats.totalRooms}</h2>
                <a href="/rooms">Manage Rooms &rarr;</a>
            </div>

            <div class="dashboard-stat-card stat-purple">
                <p>Total Bookings</p>
                <h2>${stats.totalBookings}</h2>
                <a href="/bookings">View Bookings &rarr;</a>
            </div>

            <div class="dashboard-stat-card stat-orange">
                <p>Pending Bookings</p>
                <h2>${stats.pendingBookings}</h2>
                <a href="/bookings?status=pending">
                    Review Bookings &rarr;
                </a>
            </div>

        </div>

        <!-- Overview Panels -->

        <div class="dashboard-panels">

            <div class="dashboard-panel">

                <h2>Booking Overview</h2>

                <div class="dashboard-overview-row">
                    <span>Pending</span>
                    <strong class="status-pending">
                        ${stats.pendingBookings}
                    </strong>
                </div>

                <div class="dashboard-overview-row">
                    <span>Confirmed</span>
                    <strong class="status-confirmed">
                        ${stats.confirmedBookings}
                    </strong>
                </div>

                <div class="dashboard-overview-row">
                    <span>Completed</span>
                    <strong class="status-completed">
                        ${stats.completedBookings}
                    </strong>
                </div>

                <div class="dashboard-overview-row">
                    <span>Cancelled</span>
                    <strong class="status-cancelled">
                        ${stats.cancelledBookings}
                    </strong>
                </div>

            </div>

            <div class="dashboard-panel">

                <h2>Room Overview</h2>

                <div class="dashboard-overview-row">
                    <span>Total Rooms</span>
                    <strong>${stats.totalRooms}</strong>
                </div>

                <div class="dashboard-overview-row">
                    <span>Enabled Rooms</span>
                    <strong class="status-confirmed">
                        ${stats.availableRooms}
                    </strong>
                </div>

                <div class="dashboard-overview-row">
                    <span>Unavailable Rooms</span>
                    <strong class="status-cancelled">
                        ${stats.unavailableRooms}
                    </strong>
                </div>

            </div>

        </div>

        <!-- Quick Actions -->

        <div class="dashboard-panel">

            <h2>Quick Actions</h2>

            <div class="dashboard-quick-actions">

                <a href="/add-hotel">
                    + Add New Hotel
                </a>

                <a href="/rooms/add">
                    + Add New Room
                </a>

                <a href="/bookings">
                    Manage Reservations
                </a>

            </div>

        </div>

        <!-- Recent Bookings -->

        <div class="dashboard-panel">

            <div class="dashboard-panel-heading">

                <h2>Recent Bookings</h2>

                <a href="/bookings">
                    View All Bookings &rarr;
                </a>

            </div>

            <div class="dashboard-table-wrapper">

                <table class="dashboard-table">

                    <thead>
                        <tr>
                            <th>Booking ID</th>
                            <th>Customer</th>
                            <th>Hotel</th>
                            <th>Room</th>
                            <th>Check-in</th>
                            <th>Total Price</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>

                    ${stats.recentBookings.length === 0 ? `

                        <tr>
                            <td colspan="7"
                                class="dashboard-empty">
                                No bookings found.
                            </td>
                        </tr>

                    ` : stats.recentBookings.map(booking => `

                        <tr>

                            <td>
                                #${Number(booking.booking_id)}
                            </td>

                            <td>
                                ${e(booking.customer_name)}
                            </td>

                            <td>
                                ${e(booking.hotel_name)}
                            </td>

                            <td>
                                ${e(booking.room_number)}
                            </td>

                            <td>
                                ${e(booking.check_in_date)}
                            </td>

                            <td>
                                ${Number(booking.price).toFixed(2)}
                            </td>

                            <td>
                                <span class="dashboard-status
                                    status-${e(booking.status)}">
                                    ${e(booking.status)}
                                </span>
                            </td>

                        </tr>

                    `).join("")}

                    </tbody>

                </table>

            </div>

        </div>

    </section>
    `;
}