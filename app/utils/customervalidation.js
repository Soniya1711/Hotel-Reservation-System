/*
 * CUSTOMER VALIDATION UTILITY
 * Validates customer registration information before
 * a new customer account is created in the database.
 * Checks the full name, email address, phone number,
 * password and password confirmation.
 *
 * Parameter:
 * customer: Contains the submitted customer registration information.
 *
 * Returns:
 * A descriptive error message if validation fails,
 * or an empty string if all validation checks pass.
 */

// Validate customer registration information

export function validateCustomerRegistration(customer) {

    // Extract the individual registration fields from the customer object.
    const {
        full_name,
        email,
        phone,
        password,
        confirm_password
    } = customer;


    // Validate full name

    // Ensure the customer has entered a full name.
    if (!full_name) {

        return "Full name is required.";

    }

    // Ensure the full name contains between 2 and 100 characters.
    if (full_name.length < 2 || full_name.length > 100) {

        return "Full name must contain between 2 and 100 characters.";

    }

    // Allow Unicode letters, combining marks, whitespace,
    // periods, apostrophes and hyphens in the customer's name.
    const namePattern = /^[\p{L}\p{M}\s.'’-]+$/u;

    // Reject names containing unsupported characters
    // or names that do not contain at least one letter.
    if (!namePattern.test(full_name) ||
        !/\p{L}/u.test(full_name)) {

        return "Please enter a valid full name.";

    }


    // Validate email address

    // Ensure the customer has entered an email address.
    if (!email) {

        return "Email address is required.";

    }

    // Define a regular expression to check the basic email address format.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Ensure the email address follows the expected format
    // and does not exceed the maximum length of 190 characters.
    if (email.length > 190 || !emailPattern.test(email)) {

        return "Please enter a valid email address.";

    }


    // Validate phone number

    // Ensure the customer has entered a phone number.
    if (!phone) {

        return "Phone number is required.";

    }

    // Allow digits, whitespace, parentheses, hyphens
    // and an optional leading plus sign for international numbers.
    const phonePattern = /^\+?[\d\s()-]+$/;

    // Remove all non-numeric characters to count the actual digits.
    const digits = phone.replace(/\D/g, "");

    // Ensure the phone number contains only permitted characters,
    // does not exceed 30 characters and contains between 7 and 15 digits.
    if (
        !phonePattern.test(phone) ||
        phone.length > 30 ||
        digits.length < 7 ||
        digits.length > 15
    ) {

        return "Please enter a valid phone number.";

    }


    // Validate password

    // Ensure the customer has entered a password.
    if (!password) {

        return "Password is required.";

    }

    // Enforce a minimum password length of 12 characters.
    if (password.length < 12) {

        return "Password must contain at least 12 characters.";

    }

    // Enforce a maximum password length of 128 characters.
    if (password.length > 128) {

        return "Password cannot exceed 128 characters.";

    }


    // Validate password confirmation

    // Ensure the password and confirmation password match exactly
    // to prevent accidental typing errors during registration.
    if (password !== confirm_password) {

        return "Passwords do not match.";

    }


    // No validation errors

    // Return an empty string to indicate that all
    // customer registration validation checks have passed.
    return "";
}