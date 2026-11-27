// Escape database values before displaying them in HTML.
// Convert special HTML characters into safe entities to prevent HTML injection.
function escapeHtml(value) {

    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}


/*
 * ROOMS VIEW
 * Generates the rooms page, including room information,
 * search and filter controls, booking options and management actions.
 *
 * Parameters:
 * rooms: Array of room records retrieved from the database.
 * canManage: Indicates whether the user has management permissions.
 * hotelId: Identifies the selected hotel, if applicable.
 * filters: Contains the current search and filter selections.
 * selectedHotel: Contains information about the selected hotel.
 */

// Generate the rooms page
export default function roomsView(
    rooms,
    canManage = false,
    hotelId = null,
    filters = {},
    selectedHotel = null
) {

    // Generate the page heading
    // Display the selected hotel's name when browsing rooms for a specific hotel.
    const heading = selectedHotel
        ? `Rooms at ${escapeHtml(selectedHotel.hotel_name)}`
        : "Explore Our Rooms";

    // Preserve the selected hotel when clearing filters
    // Encode the hotel ID before including it in the URL.
    const roomsUrl = hotelId
        ? `/rooms?hotelId=${encodeURIComponent(hotelId)}`
        : "/rooms";

    // Generate the HTML structure of the rooms page.
    return `

    <section class="rooms-page">

        <!-- Page heading -->

        <!-- Display the page title, introductory text and hotel navigation link. -->
        <div class="rooms-heading">

            <span class="rooms-label">
                FIND YOUR PERFECT STAY
            </span>

            <h1>${heading}</h1>

            <p>
                Discover comfortable rooms designed
                for a relaxing and memorable stay.
            </p>

            <!-- Allow users to return to the hotel listing page. -->
            <a href="/hotels" class="rooms-back-link">
                ← Explore Hotels
            </a>

        </div>


        <!-- Search and filter section -->

        <!-- Provide search and filtering options to help users find suitable rooms. -->
        <div class="room-search-panel">

            <h2>Search & Filter Rooms</h2>

            <!-- Submit search and filter selections using URL query parameters. -->
            <form action="/rooms" method="GET">

                <!-- Preserve the selected hotel ID when submitting the form. -->
                ${hotelId ? `
                    <input type="hidden"
                           name="hotelId"
                           value="${escapeHtml(hotelId)}">
                ` : ""}

                <!-- Search field -->

                <div class="room-search-row">

                    <!-- Search by hotel name, room number or room type.
                         Preserve the current search value after submission. -->
                    <input
                        type="text"
                        name="search"
                        aria-label="Search rooms"
                        placeholder="Search hotel, room number or type..."
                        value="${escapeHtml(filters.search)}">

                    <!-- Submit the room search request. -->
                    <button type="submit"
                            class="room-search-btn">
                        Search
                    </button>

                </div>


                <!-- Filter fields -->

                <div class="room-filter-row">

                    <!-- Filter rooms according to their room type. -->
                    <div class="room-filter-field">

                        <label for="roomType">
                            Room Type
                        </label>

                        <select name="roomType" id="roomType">

                            <option value="">
                                All Room Types
                            </option>

                            <!-- Generate room type options dynamically
                                 and preserve the selected room type. -->
                            ${["Single", "Double", "Deluxe", "Suite"]
                                .map(type => `

                                <option value="${type}"
                                    ${filters.roomType === type
                                        ? "selected" : ""}>

                                    ${type}

                                </option>

                            `).join("")}

                        </select>

                    </div>


                    <!-- Filter rooms according to the maximum price per night. -->
                    <div class="room-filter-field">

                        <label for="maxPrice">
                            Maximum Price
                        </label>

                        <!-- Accept non-negative prices with up to two decimal places. -->
                        <input type="number"
                               name="maxPrice"
                               id="maxPrice"
                               min="0"
                               step="0.01"
                               placeholder="Any price"
                               value="${escapeHtml(filters.maxPrice)}">

                    </div>


                    <!-- Filter rooms according to the required guest capacity. -->
                    <div class="room-filter-field">

                        <label for="capacity">
                            Guests
                        </label>

                        <select name="capacity" id="capacity">

                            <option value="">Any capacity</option>

                            <!-- Generate guest capacity options from one to six.
                                 Preserve the previously selected capacity. -->
                            ${[1, 2, 3, 4, 5, 6].map(number => `

                                <option value="${number}"
                                    ${String(filters.capacity) ===
                                      String(number)
                                        ? "selected" : ""}>

                                    ${number}+ Guest(s)

                                </option>

                            `).join("")}

                        </select>

                    </div>


                    <!-- Filter rooms according to their availability status. -->
                    <div class="room-filter-field">

                        <label for="availability">
                            Availability
                        </label>

                        <select name="availability"
                                id="availability">

                            <!-- Display rooms regardless of their availability. -->
                            <option value="">All Rooms</option>

                            <!-- Filter available rooms using the value 1. -->
                            <option value="1"
                                ${filters.availability === "1"
                                    ? "selected" : ""}>
                                Available
                            </option>

                            <!-- Filter unavailable rooms using the value 0. -->
                            <option value="0"
                                ${filters.availability === "0"
                                    ? "selected" : ""}>
                                Unavailable
                            </option>

                        </select>

                    </div>

                </div>


                <!-- Provide controls for applying and clearing room filters. -->
                <div class="room-filter-actions">

                    <!-- Submit the selected filter values. -->
                    <button type="submit"
                            class="room-filter-btn">
                        Apply Filters
                    </button>

                    <!-- Clear search and filter values while preserving
                         the selected hotel when applicable. -->
                    <a href="${roomsUrl}"
                       class="room-clear-btn">
                        Clear Filters
                    </a>

                </div>

            </form>

        </div>


        <!-- Results and management actions -->

        <div class="room-results-header">

            <div>

                <!-- Display a different heading depending on management permissions. -->
                <h2>
                    ${canManage ? "Manage Rooms" : "Discover Rooms"}
                </h2>

                <!-- Display the total number of rooms matching the current filters. -->
                <p>${rooms.length} room(s) found</p>

            </div>

            <!-- Display the Add Room button only for authorized Admin and Staff users.
                 Include the selected hotel ID when available. -->
            ${canManage ? `

                <a href="/rooms/add${hotelId
                    ? `?hotelId=${encodeURIComponent(hotelId)}`
                    : ""}"
                   class="room-add-btn">

                    + Add Room

                </a>

            ` : ""}

        </div>


        <!-- Rooms grid -->

        <!-- Display the room results using individual room cards. -->
        <div class="rooms-grid">

            <!-- Display an empty-state message when no rooms match the search or filters. -->
            ${rooms.length === 0 ? `

                <div class="room-empty-state">

                    <h2>No Rooms Found</h2>

                    <p>
                        Try changing your search
                        or filter selections.
                    </p>

                    <!-- Allow users to reset their search and filter selections. -->
                    <a href="${roomsUrl}"
                       class="room-primary-btn">
                        Clear Filters
                    </a>

                </div>

            ` : rooms.map(room => {

                // Determine whether the room is marked as available.
                // Convert the database value to a number before comparison.
                const available =
                    Number(room.availability) === 1;

                // Retrieve the room image path
                // Convert missing image values into an empty string
                // and remove unnecessary whitespace.
                const imagePath = String(room.image_path ?? "").trim();

                // Check whether the image path is valid
                // Allow HTTP, HTTPS and root-relative image paths.
                // Reject protocol-relative paths and local paths containing backslashes.
                const validImage =
                    imagePath.startsWith("https://") ||
                    imagePath.startsWith("http://") ||
                    (
                        imagePath.startsWith("/") &&
                        !imagePath.startsWith("//") &&
                        !imagePath.includes("\\")
                    );

                // Generate an individual HTML card for the current room.
                return `

                    <article class="room-card">

                        <!-- Room image -->

                        <div class="room-image">

                            <!-- Display the room image when the path passes validation.
                                 Otherwise, display a placeholder. -->
                            ${validImage ? `

                                <img
                                    src="${escapeHtml(imagePath)}"
                                    alt="${escapeHtml(room.room_type)} Room"
                                    loading="lazy">

                            ` : `

                                <!-- Placeholder displayed when no valid image is provided. -->
                                <div class="room-image-placeholder">

                                    <span>🛏</span>

                                    <p>No room image available</p>

                                </div>

                            `}

                            <!-- Display the room availability indicator.
                                 Apply the appropriate CSS class based on availability. -->
                            <span class="room-status
                                ${available
                                    ? "room-available"
                                    : "room-unavailable"}">

                                ${available
                                    ? "Available"
                                    : "Unavailable"}

                            </span>

                        </div>


                        <!-- Room information -->

                        <div class="room-info">

                            <!-- Display the name of the hotel associated with the room. -->
                            <span class="room-hotel-name">
                                ${escapeHtml(room.hotel_name)}
                            </span>

                            <!-- Display the room type as the card heading. -->
                            <h3>
                                ${escapeHtml(room.room_type)} Room
                            </h3>

                            <!-- Display additional room details. -->
                            <div class="room-meta">

                                <!-- Display the room number. -->
                                <span>
                                    Room ${escapeHtml(room.room_number)}
                                </span>

                                <!-- Display the maximum guest capacity of the room. -->
                                <span>
                                    ${escapeHtml(room.capacity)} Guest(s)
                                </span>

                            </div>

                            <!-- Display the room description or a default message
                                 when no description is available. -->
                            <p class="room-description">

                                ${escapeHtml(
                                    room.description ||
                                    "Enjoy a comfortable and relaxing stay."
                                )}

                            </p>


                            <!-- Room price -->

                            <!-- Convert the room price to a number and
                                 display it with two decimal places. -->
                            <div class="room-price">

                                ${Number(room.price_per_night).toFixed(2)}

                                <span> / night</span>

                            </div>


                            <!-- Future customer actions -->

                            <!-- Display booking actions only outside the management interface. -->
                            ${!canManage ? `

                                <div class="room-actions">

                                    <!-- Allow customers to access the booking form
                                         when the room is marked as available. -->
                                    ${available ? `

                                        <a
                                            href="/bookings/add?roomId=${Number(room.room_id)}"
                                            class="room-book-btn">
                                            Book Now</a>

                                    ` : `

                                        <!-- Disable the booking button for unavailable rooms. -->
                                        <button
                                            type="button"
                                            class="room-book-btn"
                                            disabled>
                                            Unavailable
                                        </button>

                                    `}

                                </div>

                            ` : ""}


                            <!-- Admin and Staff actions -->

                            <!-- Display room management actions only when
                                 the user has management permissions. -->
                            ${canManage ? `

                                <div class="room-management">

                                    <!-- Navigate to the Edit Room page
                                         using the selected room ID. -->
                                    <a href="/rooms/edit?id=${Number(room.room_id)}"
                                       class="room-edit-btn">

                                        Edit Room

                                    </a>

                                    <!-- Submit a POST request to delete the selected room.
                                         Ask for confirmation before submitting the form. -->
                                    <form action="/rooms/delete"
                                          method="POST"
                                          onsubmit="return confirm('Are you sure you want to delete this room?')">

                                        <!-- Include the room ID to identify
                                             the room that should be deleted. -->
                                        <input
                                            type="hidden"
                                            name="room_id"
                                            value="${Number(room.room_id)}">

                                        <!-- Submit the room deletion request. -->
                                        <button type="submit"
                                                class="room-delete-btn">

                                            Delete Room

                                        </button>

                                    </form>

                                </div>

                            ` : ""}

                        </div>

                    </article>

                `;

            }).join("")}

        </div>

    </section>

    `;
}