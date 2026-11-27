// Generate the login page and display an error message when authentication fails
export default function loginView(error = "") {

    // Return the HTML content for the login page
    return `
        <section class="login-section">

            <!-- Display the login page heading and instructions -->
            <div class="login-heading">
             <h2>Admin / Staff Login</h2>
             <p>Please log in to manage the Hotel Reservation System.</p>
            </div>

            <!-- Display an error message only when an error is provided -->
            ${error ? `<p class="login-error">${error}</p>` : ""}

            <!-- Submit the login credentials to the login controller using POST -->
            <form action="/login" method="POST">

                <!-- Username input field -->
                <div class="form-groups">
                    <label for="username">Username</label>
                    <input type="text" id="username" name="username" required 
                         autocomplete="username"
                    >
                </div>
                <br>

                <!-- Password input field -->
                <div class="form-groups">
                    
                <label for="password">Password</label>
                   
                    <input type="password" id="password" name="password"  name="password" required
                        autocomplete="current-password"
                    >
                </div>
                

                <!-- Submit the entered username and password for authentication -->
                <button type="submit" class="login-submit">Log In</button>
            </form>
            <!-- Additional information for staff -->
            <p class="login-footer">
                Authorised Admin and Staff Access Only
            </p>
        </section>
    `;
}
