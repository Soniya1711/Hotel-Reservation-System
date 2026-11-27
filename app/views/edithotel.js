/*
 * EDIT HOTEL VIEW
 * Generates the HTML form for editing existing hotel information.
 * The current hotel details are displayed in the form fields
 * so administrators and staff can update the information.
 */


import {
    escapeHtml as e
} from "../utils/booking.js";


export default function editHotelView(
    hotel,
    error = ""
) {

    // Format available date

    let availableDate = "";

    if (hotel.available_date instanceof Date) {

        const year = hotel.available_date.getFullYear();

        const month = String(
            hotel.available_date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            hotel.available_date.getDate()
        ).padStart(2, "0");

        availableDate = `${year}-${month}-${day}`;

    } else if (hotel.available_date) {

        availableDate = String(
            hotel.available_date
        ).slice(0, 10);

    }


    return `

        <section class="add-hotel">

            <div class="add-hotel-heading">

                <h2>Edit Hotel Details</h2>

                <p>
                    Update the hotel information below
                    and save your changes.
                </p>

            </div>


            ${error ? `

                <div class="hotel-validation-error" role="alert">

                    <strong>Unable to update hotel</strong>

                    <p>${e(error)}</p>

                </div>

            ` : ""}


            <form
                action="/hotels/edit?id=${Number(hotel.hotel_id)}"
                method="POST"
            >

                <div class="form-grid">


                    <!-- Hotel name -->

                    <div class="form-group">

                        <label for="hotel_name">
                            Hotel Name
                        </label>

                        <input
                            type="text"
                            id="hotel_name"
                            name="hotel_name"
                            value="${e(hotel.hotel_name)}"
                            required
                            minlength="2"
                            maxlength="100"
                        >

                    </div>


                    <!-- Location -->

                    <div class="form-group">

                        <label for="location">
                            Location
                        </label>

                        <input
                            type="text"
                            id="location"
                            name="location"
                            value="${e(hotel.location)}"
                            required
                            minlength="2"
                            maxlength="100"
                        >

                    </div>


                    <!-- Star rating -->

                    <div class="form-group">

                        <label for="star_rating">
                            Star Rating
                        </label>

                        <select
                            id="star_rating"
                            name="star_rating"
                            required
                        >

                            ${[1, 2, 3, 4, 5].map(rating => `

                                <option
                                    value="${rating}"
                                    ${Number(hotel.star_rating) === rating
                                        ? "selected" : ""}
                                >

                                    ${rating}
                                    ${rating === 1 ? "Star" : "Stars"}

                                </option>

                            `).join("")}

                        </select>

                    </div>


                    <!-- Room availability -->

                    <div class="form-group">

                        <label for="available_rooms">
                            Room Availability
                        </label>

                        <select
                            id="available_rooms"
                            name="available_rooms"
                            required
                        >

                            <option value="">
                                Choose availability
                            </option>

                            <option
                                value="1"
                                ${Number(hotel.available_rooms) === 1
                                    ? "selected" : ""}
                            >
                                Available
                            </option>

                            <option
                                value="0"
                                ${String(hotel.available_rooms) === "0"
                                    ? "selected" : ""}
                            >
                                Not Available
                            </option>

                        </select>

                    </div>


                    <!-- Available date -->

                    <div class="form-group">

                        <label for="available_date">
                            Available Date
                        </label>

                        <input
                            type="date"
                            id="available_date"
                            name="available_date"
                            value="${e(availableDate)}"
                            required
                        >

                    </div>


                    <!-- Hotel image -->

                    <div class="form-group full-width">

                        <label for="image_path">
                            Hotel Image URL
                        </label>

                        <input
                            type="url"
                            id="image_path"
                            name="image_path"
                            value="${e(hotel.image_path ?? "")}"
                            placeholder="https://example.com/hotel.jpg"
                            required
                        >

                        <small>
                            Change the image URL if you want
                            to update the hotel photo.
                        </small>

                    </div>

                </div>


                <!-- Form actions -->

                <div class="form-actions">

                    <a href="/hotels" class="back-btn">

                        Cancel

                    </a>

                    <button
                        type="submit"
                        class="add-hotel-btn"
                    >

                        Save Changes

                    </button>

                </div>

            </form>

        </section>

    `;

}