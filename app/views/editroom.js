// Escape values before displaying them in HTML
function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

// Generate the Edit Room form
export default function editRoomView(room, hotels) {

    const imagePath = String(room.image_path ?? "");

    const validImage =
        imagePath.startsWith("https://") ||
        imagePath.startsWith("http://") ||
        imagePath.startsWith("/uploads/");

    return `

        <section class="add-hotel">

            <div class="add-hotel-heading">

                <h2>Edit Room</h2>

                <p>Update the existing room information.</p>

            </div>

            <form action="/rooms/edit?id=${Number(room.room_id)}"
                  method="POST"
                  enctype="multipart/form-data">

                <div class="form-grid">

                    <!-- Select Hotel -->

                    <div class="form-group">

                        <label for="hotel_id">
                            Select Hotel
                        </label>

                        <select name="hotel_id"
                                id="hotel_id"
                                required>

                            ${hotels.map(hotel => `

                                <option
                                    value="${Number(hotel.hotel_id)}"
                                    ${Number(hotel.hotel_id) ===
                                      Number(room.hotel_id)
                                        ? "selected" : ""}>

                                    ${escapeHtml(hotel.hotel_name)}

                                </option>

                            `).join("")}

                        </select>

                    </div>


                    <!-- Room Number -->

                    <div class="form-group">

                        <label for="room_number">
                            Room Number
                        </label>

                        <input type="text"
                               name="room_number"
                               id="room_number"
                               maxlength="10"
                               value="${escapeHtml(room.room_number)}"
                               required>

                    </div>


                    <!-- Room Type -->

                    <div class="form-group">

                        <label for="room_type">
                            Room Type
                        </label>

                        <select name="room_type"
                                id="room_type"
                                required>

                            ${["Single", "Double", "Deluxe", "Suite"]
                                .map(type => `

                                <option value="${type}"
                                    ${room.room_type === type
                                        ? "selected" : ""}>

                                    ${type}

                                </option>

                            `).join("")}

                        </select>

                    </div>


                    <!-- Price per Night -->

                    <div class="form-group">

                        <label for="price_per_night">
                            Price per Night
                        </label>

                        <input type="number"
                               name="price_per_night"
                               id="price_per_night"
                               min="0.01"
                               step="0.01"
                               value="${escapeHtml(room.price_per_night)}"
                               required>

                    </div>


                    <!-- Room Capacity -->

                    <div class="form-group">

                        <label for="capacity">
                            Guest Capacity
                        </label>

                        <input type="number"
                               name="capacity"
                               id="capacity"
                               min="1"
                               value="${escapeHtml(room.capacity)}"
                               required>

                    </div>


                    <!-- Room Availability -->

                    <div class="form-group">

                        <label for="availability">
                            Availability
                        </label>

                        <select name="availability"
                                id="availability"
                                required>

                            <option value="1"
                                ${Number(room.availability) === 1
                                    ? "selected" : ""}>

                                Available

                            </option>

                            <option value="0"
                                ${Number(room.availability) === 0
                                    ? "selected" : ""}>

                                Unavailable

                            </option>

                        </select>

                    </div>


                    

                    <!-- Display Current Image -->

                    <div class="form-group room-full-width">

                        <label>Current Room Image</label>

                        ${validImage ? `

                            <img
                                src="${escapeHtml(imagePath)}"
                                alt="Current Room Image"
                                class="current-room-image">

                        ` : `

                            <p>No room image available.</p>

                        `}

                    </div>


                    <!-- Upload New Image -->

                    <div class="form-group room-full-width">

                        <label for="image">
                            Upload New Room Image
                        </label>

                        <input type="file"
                               name="image"
                               id="image"
                               accept="image/jpeg,image/png,image/webp">

                        <small class="room-upload-note">

                            Leave this field empty to keep
                            the current image.

                            Maximum file size: 5 MB.

                        </small>

                    </div>

                </div>


                <!-- Form Actions -->

                <div class="form-actions">

                    <a href="/rooms"
                       class="back-btn">

                        Cancel

                    </a>

                    <button type="submit"
                            class="add-hotel-btn">

                        Update Room

                    </button>

                </div>

            </form>

        </section>

    `;
}