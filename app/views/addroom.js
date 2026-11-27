// Escape values before displaying them in HTML
function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

// Generate the Add Room form
export default function addRoomView(
    hotels,
    hotelId = null
) {

    return `

        <section class="add-hotel">

            <div class="add-hotel-heading">

                <h2>Add New Room</h2>

                <p>
                    Enter the room information
                    and upload a room image.
                </p>

            </div>

            <form action="/rooms/add"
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

                            <option value="">
                                Select a Hotel
                            </option>

                            ${hotels.map(hotel => `

                                <option
                                    value="${Number(hotel.hotel_id)}"
                                    ${String(hotel.hotel_id) ===
                                      String(hotelId)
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
                               id="room_number"
                               name="room_number"
                               maxlength="10"
                               placeholder="Example: 104"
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

                            <option value="">
                                Select Room Type
                            </option>

                            <option value="Single">
                                Single
                            </option>

                            <option value="Double">
                                Double
                            </option>

                            <option value="Deluxe">
                                Deluxe
                            </option>

                            <option value="Suite">
                                Suite
                            </option>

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
                               placeholder="Example: 850"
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
                               placeholder="Example: 2"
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

                            <option value="1">
                                Available
                            </option>

                            <option value="0">
                                Unavailable
                            </option>

                        </select>

                    </div>


                   


                    <!-- Upload Room Image -->

                    <div class="form-group room-full-width">

                        <label for="image">
                            Upload Room Image
                        </label>

                        <input type="file"
                               name="image"
                               id="image"
                               accept="image/jpeg,image/png,image/webp"
                               required>

                        <small class="room-upload-note">
                            Supported formats: JPG, PNG and WEBP.
                            Maximum file size: 5 MB.
                        </small>

                    </div>

                </div>


                <!-- Form Actions -->

                <div class="form-actions">

                    <a href="${hotelId
                        ? `/rooms?hotelId=${encodeURIComponent(hotelId)}`
                        : "/rooms"}"
                       class="back-btn">

                        Cancel

                    </a>

                    <button type="submit"
                            class="add-hotel-btn">

                        Add Room

                    </button>

                </div>

            </form>

        </section>

    `;
}