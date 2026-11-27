/*
 * ABOUT CONTROLLER
 * Handles requests for the About Us page.
 * Uses the shared website renderer to display information
 * about the hotel reservation system, its mission and services.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the About Us page view.
import aboutView from "../views/about.js";


// Handle requests for the About Us page.
export default function aboutController() {

    // Render the About Us page using the shared website layout,
    // including the navigation header and footer.
    return render(() => aboutView());
}