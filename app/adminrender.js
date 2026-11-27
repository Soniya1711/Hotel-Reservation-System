// Import the HTML escaping utility to safely display dynamic text
// and prevent HTML injection through user information and page titles.
import { escapeHtml as e } from "./utils/booking.js";

/*
 * ADMIN RENDER FUNCTION
 * Generates the shared HTML layout for the Admin and Staff management portal.
 * Combines the selected view with the sidebar, topbar, user profile and footer.
 *
 * Parameters:
 * viewFn: Function that generates the selected management page content.
 * user: Contains the authenticated Admin or Staff user information.
 * title: Title of the current management page.
 */

export default function adminRender(
    viewFn,
    user,
    title = "Management Portal"
) {

    // Generate the page content using the selected view function.
    const content = viewFn();

    // Create the complete HTML structure of the management portal.
    const html = `
    <!DOCTYPE html>
    <html lang="en">

    <head>
        <!-- Define the character encoding of the HTML document. -->
        <meta charset="UTF-8">

        <!-- Enable responsive layouts across different screen sizes. -->
        <meta name="viewport"
              content="width=device-width, initial-scale=1.0">

        <!-- Display the current page title in the browser tab. -->
        <title>${e(title)} | Hotel Management</title>

        <!-- Load the shared website stylesheet and management portal stylesheet. -->
        <link rel="stylesheet" href="/style.css">
        <link rel="stylesheet" href="/assets/admin.css">
    </head>

    <body class="admin-body">

        <!-- Main layout containing the sidebar and management content area. -->
        <div class="admin-layout">

            <!-- Management Sidebar -->

            <aside class="admin-sidebar">

                <!-- Display the management portal name and branding. -->
                <div class="admin-brand">
                    <h2>Hotel Reservation</h2>
                    <p>Management Portal</p>
                </div>

                <!-- Label identifying the management navigation section. -->
                <div class="admin-menu-label">
                    MANAGEMENT
                </div>

                <!-- Navigation links for accessing management features. -->
                <nav class="admin-navigation">

                    <!-- Navigate to the management dashboard. -->
                    <a href="/admin/dashboard">
                        Dashboard
                    </a>

                    <!-- Navigate to the hotel management page. -->
                    <a href="/hotels">
                        Manage Hotels
                    </a>

                    <!-- Navigate to the room management page. -->
                    <a href="/rooms">
                        Manage Rooms
                    </a>

                    <!-- Navigate to the booking management page. -->
                    <a href="/bookings">
                        Manage Bookings
                    </a>

                </nav>

                <!-- Label identifying the user account section. -->
                <div class="admin-menu-label">
                    ACCOUNT
                </div>

                <!-- Navigation menu containing account-related actions. -->
                <nav class="admin-navigation">

                    <!-- Navigate to the logout page. -->
                    <a href="/logout" class="admin-logout">
                        Logout
                    </a>

                </nav>

                <!-- Display the system name at the bottom of the sidebar. -->
                <div class="admin-sidebar-footer">
                    Hotel Reservation System
                </div>

            </aside>

            <!-- Main Management Area -->

            <div class="admin-main">

                <!-- Topbar containing the current page title and user profile. -->
                <header class="admin-topbar">

                    <!-- Display the current management page title and subtitle. -->
                    <div>
                        <h2>${e(title)}</h2>
                        <p>Hotel Reservation Management</p>
                    </div>

                    <!-- Display information about the authenticated user. -->
                    <div class="admin-profile">

                        <!-- Generate the avatar using the first uppercase character
                             of the user's full name or username.
                             Use Staff as the fallback when neither is available. -->
                        <div class="admin-avatar">
                            ${e(
                                String(
                                    user?.FullName ||
                                    user?.Username ||
                                    "Staff"
                                ).charAt(0).toUpperCase()
                            )}
                        </div>

                        <!-- Display the authenticated user's name and assigned role. -->
                        <div class="admin-profile-info">

                            <!-- Display the full name, username or default Staff label.
                                 Escape the value before inserting it into the HTML. -->
                            <strong>
                                ${e(
                                    user?.FullName ||
                                    user?.Username ||
                                    "Staff"
                                )}
                            </strong>

                            <!-- Display the user's assigned role.
                                 Use Staff as the fallback if no role is available. -->
                            <span>
                                ${e(user?.Role || "Staff")}
                            </span>

                        </div>

                    </div>

                </header>

                <!-- Insert the content generated by the selected view function.
                     This allows management pages to reuse the same shared layout. -->
                <main class="admin-content">
                    ${content}
                </main>

                <!-- Display the management portal footer with the current year. -->
                <footer class="admin-footer">
                    &copy; ${new Date().getFullYear()}
                    Hotel Reservation System
                </footer>

            </div>

        </div>

        <!-- =========================================
             HOTEL SEARCH TOGGLE FUNCTIONALITY
        ========================================= -->

        <script>

            // Retrieve the button used to show or hide the hotel search panel.
            const toggleButton =
                document.getElementById("toggle-search");

            // Retrieve the hotel search and filter section.
            const searchSection =
                document.getElementById("hotel-search-section");

            // Ensure both elements exist before attaching the event listener.
            // This prevents errors on management pages without a search panel.
            if (toggleButton && searchSection) {

                // Listen for clicks on the search toggle button.
                toggleButton.addEventListener("click", () => {

                    // Add or remove the hidden CSS class
                    // to control the visibility of the search section.
                    searchSection.classList.toggle("hidden");
                });
            }
        </script>

    </body>
    </html>
    `;

    // Return the generated management page as an HTTP response.
    return new Response(html, {
        headers: {

            // Specify that the response contains HTML using UTF-8 encoding.
            "Content-Type": "text/html; charset=utf-8",

            // Prevent browsers and intermediaries from caching management pages
            // that may contain private or sensitive information.
            "Cache-Control": "no-store"
        }
    });
}