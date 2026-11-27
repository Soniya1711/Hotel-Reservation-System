/// <reference lib="dom" />

// Get the reservation form from the HTML document.
const form = document.getElementById("reservation-form");

// Get the check-in and check-out date input fields.
const checkIn = document.getElementById("check_in_date");
const checkOut = document.getElementById("check_out_date");

// Get the elements used to display the number of nights and total booking price.
const nightsElement = document.getElementById("booking-nights");
const totalElement = document.getElementById("booking-total");

// Calculate the number of nights and total reservation price
// based on the selected check-in and check-out dates.
function calculatePrice() {

    // Ensure that all required HTML elements exist and have the correct types.
    // Stop the function if any required element is missing or invalid.
    if (
        !(form instanceof HTMLFormElement) ||
        !(checkIn instanceof HTMLInputElement) ||
        !(checkOut instanceof HTMLInputElement) ||
        !nightsElement ||
        !totalElement
    ) {
        return;
    }

    // Retrieve the room price per night from the form's data-rate attribute.
    const roomPrice = Number(form.dataset.rate);

    // Update the minimum check-out date when a check-in date is selected.
    if (checkIn.value) {

        // Convert the selected check-in date into a UTC Date object.
        const nextDay = new Date(
            `${checkIn.value}T00:00:00Z`
        );

        // Add one day to ensure the reservation is at least one night.
        nextDay.setUTCDate(nextDay.getUTCDate() + 1);

        // Set the earliest allowed check-out date in YYYY-MM-DD format.
        checkOut.min = nextDay.toISOString().slice(0, 10);

        // Clear the check-out date if it is earlier than the allowed minimum date.
        if (checkOut.value < checkOut.min) {
            checkOut.value = "";
        }
    }

    // Reset the booking summary if either date has not been selected.
    if (!checkIn.value || !checkOut.value) {

        nightsElement.textContent = "0";
        totalElement.textContent = "0.00";

        return;
    }

    // Convert both selected dates into UTC Date objects
    // to avoid differences caused by local time zones and daylight saving time.
    const start = new Date(`${checkIn.value}T00:00:00Z`);
    const end = new Date(`${checkOut.value}T00:00:00Z`);

    // Calculate the number of nights by converting milliseconds into days.
    // 86400000 represents the number of milliseconds in one day.
    // Math.max prevents the number of nights from becoming negative.
    const nights = Math.max(
        0,
        (end.getTime() - start.getTime()) / 86400000
    );

    // Calculate the total booking price by multiplying
    // the number of nights by the room price per night.
    const total = nights * roomPrice;

    // Update the booking summary with the calculated number of nights
    // and display the total price with two decimal places.
    nightsElement.textContent = String(nights);
    totalElement.textContent = total.toFixed(2);
}

// Recalculate the booking price whenever the check-in date changes.
checkIn?.addEventListener("change", calculatePrice);

// Recalculate the booking price whenever the check-out date changes.
checkOut?.addEventListener("change", calculatePrice);

// Run the calculation when the page loads to initialize the booking summary.
calculatePrice();