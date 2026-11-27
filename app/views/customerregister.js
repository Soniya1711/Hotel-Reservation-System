// Import the HTML escaping utility to safely display error messages
// and previously entered customer information.
import { escapeHtml } from "../utils/booking.js";


/*
 * CUSTOMER REGISTRATION VIEW
 * Generates the registration page that allows new customers
 * to create an account in the hotel reservation system.
 *
 * Parameters:
 * error: Contains an error message if registration fails.
 * values: Contains previously submitted customer information
 * so that customers do not need to re-enter all their details.
 */

export default function customerRegisterView(
    error = "",
    values = {}
) {

    // Generate the HTML structure of the customer registration page.
    return `

        <section class="customer-auth-page">

            <!-- Main container for the customer registration form. -->
            <div class="customer-auth-card">

                <!-- Registration page heading and introductory information. -->
                <div class="customer-auth-heading">

                    <span class="customer-auth-label">
                        JOIN HOTEL RESERVATION
                    </span>

                    <h1>Create Your Account</h1>

                    <p>
                        Discover exceptional hotels and manage
                        your reservations in one place.
                    </p>

                </div>


                <!-- Display an error message only when a registration error exists.
                     Escape the message before displaying it in the HTML. -->
                ${error ? `

                    <div class="customer-auth-error" role="alert">

                        ${escapeHtml(error)}

                    </div>

                ` : ""}


                <!-- =========================================
                     CUSTOMER REGISTRATION FORM
                ========================================= -->

                <!-- Submit customer registration information using a POST request. -->
                <form
                    action="/customer/register"
                    method="POST"
                    class="customer-auth-form"
                >


                    <!-- Full name input field. -->
                    <div class="customer-form-group">

                        <label for="full_name">
                            Full Name
                        </label>

                        <!-- Require a full name between 2 and 100 characters.
                             Preserve the previously entered name if registration fails.
                             Enable browser autofill for the customer's name. -->
                        <input
                            type="text"
                            id="full_name"
                            name="full_name"
                            placeholder="Enter your full name"
                            value="${escapeHtml(values.full_name || "")}"
                            minlength="2"
                            maxlength="100"
                            autocomplete="name"
                            required
                        >

                    </div>


                    <!-- Email address input field. -->
                    <div class="customer-form-group">

                        <label for="email">
                            Email Address
                        </label>

                        <!-- Require an email address with a maximum length of 190 characters.
                             Enable browser email format validation and autofill.
                             Preserve the previously entered email address. -->
                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter your email address"
                            value="${escapeHtml(values.email || "")}"
                            maxlength="190"
                            autocomplete="email"
                            required
                        >

                    </div>


                    <!-- Phone number input field. -->
                    <div class="customer-form-group">

                        <label for="phone">
                            Phone Number
                        </label>

                        <!-- Require a phone number with a maximum length of 30 characters.
                             Preserve the previously entered phone number
                             and enable telephone number autofill. -->
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            placeholder="Enter your phone number"
                            value="${escapeHtml(values.phone || "")}"
                            maxlength="30"
                            autocomplete="tel"
                            required
                        >

                    </div>


                    <!-- Password creation input field. -->
                    <div class="customer-form-group">

                        <label for="password">
                            Password
                        </label>

                        <!-- Require a password between 12 and 128 characters.
                             Mask the entered password and indicate that
                             the field is intended for a new password.
                             Do not repopulate the password after a failed submission. -->
                        <input
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Create a password"
                            minlength="12"
                            maxlength="128"
                            autocomplete="new-password"
                            required
                        >

                        <!-- Inform customers about the minimum password length. -->
                        <small>
                            Use at least 12 characters.
                        </small>

                    </div>


                    <!-- Password confirmation input field. -->
                    <div class="customer-form-group">

                        <label for="confirm_password">
                            Confirm Password
                        </label>

                        <!-- Require customers to enter their password again.
                             The submitted confirmation is used by server-side
                             validation to check whether both passwords match. -->
                        <input
                            type="password"
                            id="confirm_password"
                            name="confirm_password"
                            placeholder="Confirm your password"
                            minlength="12"
                            maxlength="128"
                            autocomplete="new-password"
                            required
                        >

                    </div>


                    <!-- Submit the completed registration form
                         for server-side validation and account creation. -->
                    <button
                        type="submit"
                        class="customer-auth-btn"
                    >
                        Create Account
                    </button>


                </form>


                <!-- =========================================
                     CUSTOMER NAVIGATION LINKS
                ========================================= -->

                <!-- Provide navigation options below the registration form. -->
                <div class="customer-auth-bottom">

                    <!-- Allow existing customers to navigate to the login page
                         instead of creating another account. -->
                    <p>
                        Already have an account?

                        <a href="/customer/login">
                            Sign In
                        </a>
                    </p>

                    <!-- Allow customers to return to the website homepage. -->
                    <a href="/" class="customer-back-link">
                        &larr; Back to Home
                    </a>

                </div>

            </div>

        </section>

    `;
}