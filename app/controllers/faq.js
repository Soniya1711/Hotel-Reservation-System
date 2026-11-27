/*
 * FAQ CONTROLLER
 * Handles requests for the Frequently Asked Questions page.
 * Displays information about hotel reservations, booking management
 * and common customer enquiries.
 */

// Import the shared HTML rendering function.
import render from "../render.js";

// Import the Frequently Asked Questions page view.
import faqView from "../views/faq.js";


export default function faqController() {

    // Render the FAQ view using the shared website layout
    // and return the generated HTML response to the browser.
    return render(() => faqView());

}