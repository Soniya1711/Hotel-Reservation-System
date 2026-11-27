/*
 * ADD HOTEL VIEW
 * Generates the HTML form used by administrators and staff
 * to enter and submit new hotel information.
*/


// Import the HTML escaping utility to safely display error messages
// and previously entered hotel information.
import { escapeHtml as e } from "../utils/booking.js";


// Parameters:
// error: Contains a validation error message if hotel creation fails.
// hotel: Contains previously submitted hotel information.
export default function addHotelView(
    error = "",
    hotel = {}
) {

    // Generate the HTML structure of the Add Hotel page.
    return `

        <section class="add-hotel">

            <!-- Page heading and introductory information. -->
            <div class="add-hotel-heading">

                <h2>Add a New Hotel</h2>

                <p>
                    Enter the hotel information below
                    to add it to your collection.
                </p>

            </div>


            <!-- Display a validation error message when hotel creation fails.
                 Escape the error message before displaying it in the HTML. -->
            ${error ? `

                <div class="hotel-validation-error" role="alert">

                    <strong>Unable to add hotel</strong>

                    <p>${e(error)}</p>

                </div>

            ` : ""}


            <!-- =========================================
                 ADD HOTEL FORM
            ========================================= -->

            <!-- Submit the hotel information using a POST request. -->
            <form action="/hotels/add" method="POST">

                <!-- Arrange the hotel input fields using a grid layout. -->
                <div class="form-grid">


                    <!-- Hotel name -->

                    <div class="form-group">

                        <label for="hotel_name">
                            Hotel Name
                        </label>

                        <!-- Require a hotel name between 2 and 100 characters.
                             Preserve the previously entered name if submission fails. -->
                        <input
                            type="text"
                            id="hotel_name"
                            name="hotel_name"
                            value="${e(hotel.hotel_name ?? "")}"
                            required
                            minlength="2"
                            maxlength="100"
                            placeholder="Enter hotel name"
                        >

                    </div>


                    <!-- Location -->

                    <div class="form-group">

                        <label for="location">
                            Location
                        </label>

                        <!-- Require a hotel location between 2 and 100 characters.
                             Preserve the previously entered location. -->
                        <input
                            type="text"
                            id="location"
                            name="location"
                            value="${e(hotel.location ?? "")}"
                            required
                            minlength="2"
                            maxlength="100"
                            placeholder="Enter city"
                        >

                    </div>


                    <!-- Star rating -->

                    <div class="form-group">

                        <label for="star_rating">
                            Star Rating
                        </label>

                        <!-- Require the user to select a hotel star rating. -->
                        <select
                            id="star_rating"
                            name="star_rating"
                            required
                        >

                            <option value="">
                                Choose rating
                            </option>

                            <!-- Generate rating options dynamically from one to five stars.
                                 Preserve the previously selected rating.
                                 Display Star or Stars according to the rating value. -->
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

                        <!-- Require the user to select the hotel's room availability status. -->
                        <select
                            id="available_rooms"
                            name="available_rooms"
                            required
                        >

                            <option value="">
                                Choose availability
                            </option>

                            <!-- Use the value 1 to represent available rooms.
                                 Preserve the selection after a failed submission. -->
                            <option
                                value="1"
                                ${String(hotel.available_rooms) === "1"
                                    ? "selected" : ""}
                            >
                                Available
                            </option>

                            <!-- Use the value 0 to represent unavailable rooms.
                                 Preserve the selection after a failed submission. -->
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

                        <!-- Provide a date input for selecting the hotel's available date.
                             Preserve the previously entered date when applicable. -->
                        <input
                            type="date"
                            id="available_date"
                            name="available_date"
                            value="${e(hotel.available_date ?? "")}"
                            required
                        >

                    </div>


                    <!-- Hotel image -->

                    <div class="form-group full-width">

                        <label for="image_path">
                            Hotel Image URL
                        </label>

                        <!-- Require an image URL and enable built-in browser URL validation.
                             Preserve the previously entered image URL. -->
                        <input
                            type="url"
                            id="image_path"
                            name="image_path"
                            value="${e(hotel.image_path ?? "")}"
                            placeholder="https://example.com/hotel.jpg"
                            required
                        >

                        <!-- Explain how to provide the hotel image. -->
                        <small>
                            Paste a direct link to your hotel image.
                        </small>

                    </div>

                </div>


                <!-- Form actions -->

                <!-- =========================================
                     FORM SUBMISSION AND NAVIGATION
                ========================================= -->

                <div class="form-actions">

                    <!-- Return to the hotel listing page without submitting the form. -->
                    <a href="/hotels" class="back-btn">

                        Back to Hotels

                    </a>

                    <!-- Submit the completed form for server-side validation
                         and creation of the new hotel record. -->
                    <button
                        type="submit"
                        class="add-hotel-btn"
                    >

                        Add Hotel

                    </button>

                </div>

            </form>

        </section>

    `;

}