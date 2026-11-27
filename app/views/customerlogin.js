// Import the HTML escaping utility to safely display error messages
// and previously entered email addresses.
import { escapeHtml } from "../utils/booking.js";


/*
 * CUSTOMER LOGIN VIEW
 * Generates the login page that allows registered customers
 * to sign in and access their personal account and reservations.
 *
 * Parameters:
 * error: Contains an error message if the login attempt fails.
 * email: Contains the previously submitted email address.
 * registered: Indicates whether the customer has successfully registered.
 * next: Specifies the intended destination after successful login.
 */

export default function customerLoginView(
    error = "",
    email = "",
    registered = false,
     next = "/customer/dashboard"
) {

    // Generate the HTML structure of the customer login page.
    return `

        <section class="customer-auth-page">

            <!-- Main container for the customer login form. -->
            <div class="customer-auth-card">

                <!-- Login page heading and introductory information. -->
                <div class="customer-auth-heading">

                    <span class="customer-auth-label">
                        YOUR PERSONAL ACCOUNT
                    </span>

                    <h1>Welcome Back</h1>

                    <p>
                        Sign in to manage your profile
                        and hotel reservations.
                    </p>

                </div>


                <!-- Display a success message after successful account registration. -->
                ${registered ? `

                    <div class="customer-auth-success">

                        Your account has been created successfully.
                        You can now sign in.

                    </div>

                ` : ""}


                <!-- Display an error message if the login attempt fails.
                     Escape the message before inserting it into the HTML. -->
                ${error ? `

                    <div class="customer-auth-error" role="alert">

                        ${escapeHtml(error)}

                    </div>

                ` : ""}


                <!-- =========================================
                     CUSTOMER LOGIN FORM
                ========================================= -->

                <!-- Submit customer credentials using a POST request.
                     Preserve the intended destination through the next query parameter.
                     Encode the destination before including it in the URL. -->
                <form
                    action="/customer/login?next=${encodeURIComponent(next)}"
                    method="POST"
                    class="customer-auth-form"
                >

                    <!-- Customer email address input field. -->
                    <div class="customer-form-group">

                        <label for="email">
                            Email Address
                        </label>

                        <!-- Require a valid email address with a maximum length
                             of 190 characters.
                             Preserve the previously entered email address
                             and enable browser autofill for login credentials. -->
                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter your email address"
                            value="${escapeHtml(email)}"
                            maxlength="190"
                            autocomplete="username"
                            required
                        >

                    </div>


                    <!-- Customer password input field. -->
                    <div class="customer-form-group">

                        <label for="password">
                            Password
                        </label>

                        <!-- Mask the entered password and require a value
                             with a maximum length of 128 characters.
                             Enable autofill for the customer's existing password.
                             Do not repopulate the password after a failed login attempt. -->
                        <input
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter your password"
                            maxlength="128"
                            autocomplete="current-password"
                            required
                        >

                    </div>


                    <!-- Submit the login form for server-side authentication. -->
                    <button
                        type="submit"
                        class="customer-auth-btn"
                    >
                        Sign In
                    </button>

                </form>


                <!-- =========================================
                     CUSTOMER NAVIGATION LINKS
                ========================================= -->

                <!-- Provide additional navigation options below the login form. -->
                <div class="customer-auth-bottom">

                    <!-- Direct new customers to the account registration page. -->
                    <p>
                        Don't have an account?

                        <a href="/customer/register">
                            Create Account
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