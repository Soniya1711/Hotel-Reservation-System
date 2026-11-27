import { escapeHtml } from "../utils/booking.js";

// Generate the hotel details page
export default function hotelDetailsView(hotel) {

    // Ensure the star rating is between 0 and 5
    const rating = Math.max(
        0,
        Math.min(5, Math.floor(Number(hotel.star_rating) || 0))
    );

    // Validate the hotel image path
    const imagePath = String(hotel.image_path || "");

    const validImage =
        /^https?:\/\//i.test(imagePath) ||
        imagePath.startsWith("/uploads/");

    return `
        <section class="hotel-details-page">

            <div class="hotel-details-container">

                <!-- Back navigation -->

                <a href="/hotels" class="hotel-details-back">
                    &larr; Back to Hotels
                </a>

                <!-- Hotel heading -->

                <div class="hotel-details-heading">

                    <span class="hotel-details-label">
                        DISCOVER YOUR NEXT STAY
                    </span>

                    <h1>${escapeHtml(hotel.hotel_name)}</h1>

                    <div class="hotel-details-meta">

                        <span class="hotel-details-stars"
                              aria-label="${rating} out of 5 stars">

                            ${"★".repeat(rating)}
                            ${"☆".repeat(5 - rating)}

                        </span>

                        <span class="hotel-details-location">
                            ${escapeHtml(hotel.location)}
                        </span>

                    </div>

                </div>

                <!-- Main hotel image -->

                <div class="hotel-details-banner">

                    ${validImage ? `
                        <img
                            src="${escapeHtml(imagePath)}"
                            alt="${escapeHtml(hotel.hotel_name)}"
                        >
                    ` : `
                        <div class="hotel-details-placeholder">
                            No hotel image available
                        </div>
                    `}

                </div>

                <!-- Hotel information and reservation section -->

                <div class="hotel-details-layout">

                    <!-- Hotel overview -->

                    <div class="hotel-overview">

                        <h2>Hotel Overview</h2>

                        <p>
                            Explore the accommodation options at
                            ${escapeHtml(hotel.hotel_name)}
                            in ${escapeHtml(hotel.location)}
                            and find the perfect room for your next stay.
                        </p>

                        <div class="hotel-information">

                            <h2>Hotel Information</h2>

                            <div class="hotel-information-grid">

                                <div class="hotel-information-item">

                                    <span>Location</span>

                                    <strong>
                                        ${escapeHtml(hotel.location)}
                                    </strong>

                                </div>

                                <div class="hotel-information-item">

                                    <span>Hotel Rating</span>

                                    <strong>
                                        ${rating} Stars
                                    </strong>

                                </div>

                            </div>

                        </div>

                    </div>

                    <!-- Reservation card -->

                    <aside class="hotel-reservation-card">

                        <span class="hotel-details-label">
                            YOUR NEXT EXPERIENCE
                        </span>

                        <h2>Plan Your Stay</h2>

                        <p>
                            Discover our rooms and find accommodation
                            that suits your needs.
                        </p>

                        <div class="hotel-reservation-features">

                            <div>
                                <span>✓</span>
                                Explore room types
                            </div>

                            <div>
                                <span>✓</span>
                                Choose your preferred dates
                            </div>

                            <div>
                                <span>✓</span>
                                Make a reservation
                            </div>

                        </div>

                        <a
                            href="/rooms?hotelId=${Number(hotel.hotel_id)}"
                            class="hotel-view-rooms-btn"
                        >
                            View Rooms &rarr;
                        </a>

                        <p class="hotel-reservation-note">
                            No account required to book
                        </p>

                    </aside>

                </div>

            </div>

        </section>
    `;
}