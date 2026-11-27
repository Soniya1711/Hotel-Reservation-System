import {
    getAuthenticatedUser,
    hasManagementAccess
} from "./auth.js";


// Escape HTML
export function escapeHtml(value = "") {

    return String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]
    );
}


// Get today's date
export function todayDate() {

    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}


// Validate a date
function validDate(value) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}


// Read booking form
export function readBookingForm(formData) {

    return {

        customer_name: String(
            formData.get("customer_name") ?? ""
        ).trim(),

        customer_email: String(
            formData.get("customer_email") ?? ""
        ).trim(),

        customer_phone: String(
            formData.get("customer_phone") ?? ""
        ).trim(),

        check_in_date: String(
            formData.get("check_in_date") ?? ""
        ),

        check_out_date: String(
            formData.get("check_out_date") ?? ""
        )

    };
}


// Validate booking information
export function validateBooking(data) {

    const name = String(data.customer_name ?? "").trim();
    const email = String(data.customer_email ?? "").trim();
    const phone = String(data.customer_phone ?? "").trim();
    // Validate customer name
    if (!name) {
        return "Customer name is required.";
    }

    if (name.length < 2 || name.length > 100) {
        return "Name must contain between 2 and 100 characters.";
    }

    if (!/^[\p{L}\p{M}\s.'’-]+$/u.test(name) ||
        !/\p{L}/u.test(name)) {
        return "Please enter a valid customer name.";
    }

   // Validate email
    if (!email) {
        return "Email address is required.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email) || email.length > 190) {
        return "Please enter a valid email address.";
    }

     // Validate phone number
    if (!phone) {
        return "Phone number is required.";
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (
        !/^\+?[\d\s()-]+$/.test(phone) ||
        phoneDigits.length < 7 ||
        phoneDigits.length > 15 ||
        phone.length > 30
    ) {
        return "Please enter a valid phone number.";
    }

    // Validate check-in date
    if (!data.check_in_date) {
        return "Please select a check-in date.";
    }

    // Validate check-out date
    if (!data.check_out_date) {
        return "Please select a check-out date.";
    }

    // Check whether dates are valid
    if (
        !validDate(data.check_in_date) ||
        !validDate(data.check_out_date)
    ) {
        return "Please enter valid booking dates.";
    }

    // Prevent past bookings
    if (data.check_in_date < todayDate()) {
        return "Check-in date cannot be in the past.";
    }

    // Check-out must be after check-in
    if (data.check_out_date <= data.check_in_date) {
        return "Check-out date must be after check-in date.";
    }

    return "";
}


// Check staff/admin authentication
export async function getBookingManager(request) {

    const user = await getAuthenticatedUser(request);

    if (!user || !hasManagementAccess(user)) {
        return null;
    }

    return user;
}


// Validate POST request origin
export function validOrigin(request) {

    return request.headers.get("origin") ===
        new URL(request.url).origin;
}


// Validate database ID
export function validId(id) {

    return Number.isSafeInteger(id) && id > 0;
}


// Prevent exposing database errors
export function bookingError(error) {

    console.error(error);

    return error.code
        ? "Unable to save booking. Please try again."
        : error.message;
}