 import { escapeHtml } from "../utils/booking.js";
 // Generate the hotel listing page with search, filter and management options
export default function hotelsView(hotels, filters = {}, canManage = false) {

    // Return the HTML content for the hotel listing page
    return `
     
     <!-- Button used to show or hide the search and filter section -->
    <button type="button" id="toggle-search">⋮</button>

        <!-- Search and Filter Section -->
        <section class="hotel-search hidden" id="hotel-search-section">

            <h2 class="hotel-search-h2">Find Your Perfect Stay</h2>

            <form action="/hotels" method="GET">

            <!-- Search Input and Button -->
                <div class="search-row">

                <!-- Keep the previously entered search term in the input -->
                <input type="text"  name="search" placeholder="Search by hotel name or location" value="${escapeHtml(filters.search || "")}">
                <button type="submit" class="search-button">Search</button>
                </div>

                <!-- Filter Options -->
                <div class="filter-row">

                <!-- Filter hotels by star rating -->
                <select name="starRating">
                    <option value="">All Star Ratings</option>

                     <!-- Keep the selected star rating after submitting the filter -->
                    <option value="1" ${filters.starRating === "1" ? "selected" : ""}>1 Star</option>
                    <option value="2" ${filters.starRating === "2" ? "selected" : ""}>2 Stars</option>
                    <option value="3" ${filters.starRating === "3" ? "selected" : ""}>3 Stars</option>
                    <option value="4" ${filters.starRating === "4" ? "selected" : ""}>4 Stars</option>
                    <option value="5" ${filters.starRating === "5" ? "selected" : ""}>5 Stars</option>
                </select>

                <!-- Filter hotels according to room availability -->
                <select name="availability">
                    <option value="">All Availability</option>

                    <option value="available" ${filters.availability === "available" ? "selected" : ""}>
                        Available
                    </option>

                    <option value="unavailable" ${filters.availability === "unavailable" ? "selected" : ""}>
                        Not Available
                    </option>
                </select>
                
                <!-- Apply the selected search and filter options -->
                <button type="submit" class="filter-button">Apply Filters</button>

                <!-- Remove all search and filter parameters -->
                <a href="/hotels" class="clear-button">Clear Filters</a>

                </div>

            </form>

        </section>

        <!-- Main heading for the hotel listing page -->
        <div class="customer-hotels-heading">

    <span>DISCOVER YOUR NEXT DESTINATION</span>

    <h1>Explore Our Hotels</h1>

    <p>Find the perfect place for your next stay.</p>

    <div class="hotel-result-count">
        ${hotels.length} ${hotels.length === 1 ? "hotel" : "hotels"} found
    </div>

</div>
        
      
        <!-- Hotels List -->
        <div class="hotels-container">

             <!-- Hotels List -->

<div class="customer-hotels-grid">

    ${hotels.length > 0 ? hotels.map(hotel => {

        const rating = Math.max(0, Math.min(5,
            Math.floor(Number(hotel.star_rating) || 0)
        ));

        const imagePath = String(hotel.image_path || "");

        const validImage =
            /^https?:\/\//i.test(imagePath) ||
            imagePath.startsWith("/uploads/");

        return `

        <!-- Individual Hotel Card -->

        <div class="customer-hotel-card">

            <!-- Hotel Image -->

            <div class="customer-hotel-image">

                <a href="/hotel-details?id=${Number(hotel.hotel_id)}"
       class="hotel-image-link">

        <img
            src="${escapeHtml(validImage ? imagePath : "/Hotel-back.jpg")}"
            alt="${escapeHtml(hotel.hotel_name)}"
            loading="lazy"
        >

    </a>

            </div>


            <!-- Hotel Information -->

            <div class="customer-hotel-info">

                <!-- Star Rating -->

                <div class="customer-hotel-stars"
                     aria-label="${rating} out of 5 stars">

                    ${"★".repeat(rating)}
                    ${"☆".repeat(5 - rating)}

                </div>


                <!-- Hotel Name -->

               <h2>
    <a href="/hotel-details?id=${Number(hotel.hotel_id)}"
       class="hotel-name-link">

        ${escapeHtml(hotel.hotel_name)}

    </a>
</h2>


                <!-- Hotel Location -->

                <p class="customer-hotel-location">

                    <svg width="16" height="16"
                         viewBox="0 0 24 24"
                         fill="none"
                         stroke="currentColor"
                         stroke-width="2"
                         aria-hidden="true">

                        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/>

                        <circle cx="12" cy="10" r="3"/>

                    </svg>

                    ${escapeHtml(hotel.location)}

                </p>


                <!-- Hotel ID: Staff and Admin Only -->

                ${canManage ? `
                    <p>
                        <strong>Hotel ID:</strong>
                        ${Number(hotel.hotel_id)}
                    </p>
                ` : ""}


                <!-- Hotel Actions -->

                <div class="customer-hotel-actions">

                    <a href="/hotel-details?id=${Number(hotel.hotel_id)}"
                       class="customer-details-btn">

                        View Details &rarr;

                    </a>

                </div>


                <!-- Admin and Staff Management -->

                ${canManage ? `

                    <div class="hotel-management-actions">

                        <a href="/hotels/edit?id=${Number(hotel.hotel_id)}"
                           class="hotel-edit-btn">

                            Edit Hotel

                        </a>

                        <form action="/hotels/delete"
                              method="POST"
                              onsubmit="return confirm('Are you sure you want to delete this hotel? This action cannot be undone.');">

                            <input type="hidden"
                                   name="hotel_id"
                                   value="${Number(hotel.hotel_id)}">

                            <button type="submit"
                                    class="hotel-delete-btn">

                                Delete Hotel

                            </button>

                        </form>

                    </div>

                ` : ""}

            </div>

        </div>

        `;

    }).join("") : `

        <!-- No Matching Hotels -->

        <section class="no-hotels">

            <h2>No Hotels Found</h2>

            <p class="Search_filter">

                We couldn't find any hotels matching
                your search. Try adjusting your search
                terms or filters to find more options.

            </p>

            <a href="/hotels" class="back-btn-filter">

                Back to Hotels

            </a>

        </section>

    `}

</div>
      
    
        <!-- Only Admin and Staff can add hotels -->
        ${canManage ? `
       <a href="/add-hotel">Add New Hotel</a>` : ""}
    `;
}
