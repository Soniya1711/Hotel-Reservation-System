// Generate the logout confirmation page
export default function logoutView() {

    // Return the HTML content for the logout page
    return `
        <section class="logout-section">
            <!-- Logout confirmation icon -->
            <div class="logout-icon">
                <span>↪</span>
            </div>

            <!-- Logout page heading and message -->
            <div class="logout-heading">
            <h2>Ready to Leave?</h2>
                <p>Are you sure you want to log out of your account?</p>
            </div>
           

            <!-- Submit a POST request to the logout controller -->
            <form action="/logout" method="POST" class="logout-form">

                <!-- Confirm the logout action -->
                <button type="submit" class="logout-confirm">Yes, Log Out </button>

                <!-- Cancel logout and return to the home page -->
                <a href="/" class="logout-cancel">Cancel</a>
            </form>

             <!-- Additional security information -->
            <p class="logout-footer">
                Your account session will be securely ended.
            </p>

        </section>
    `;
}
