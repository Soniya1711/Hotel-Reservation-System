/*
 * CONTACT CONTROLLER
 * Handles requests for the Contact Customer Service page.
 * Uses the shared website renderer to display customer support
 * and contact information.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the Contact Customer Service page view.
import contactView from "../views/contact.js";


// Handle requests for the contact page.
export default function contactController() {

    // Render the contact page using the shared website layout,
    // including the navigation header and footer.
    return render(() => contactView());
}