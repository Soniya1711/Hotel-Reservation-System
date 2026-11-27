// Import the hotel retrieval function, shared page renderer and hotels view
import getHotels from "../models/hotels.js";
import render from "../render.js";
import hotelsView from "../views/hotels.js";

// Import authentication and authorization functions
import { getAuthenticatedUser, hasManagementAccess } from "../utils/auth.js";

// This controller handles displaying and filtering hotels
export default async function hotelsController({ request }) {

    try {

        // Create a URL object to access the incoming request's URL and query parameters
        const url = new URL(request.url);

        // Retrieve the hotel search keyword from the URL query parameters
        const search = url.searchParams.get("search") || "";

        // Retrieve the selected star rating filter
        const starRating = url.searchParams.get("starRating") || "";

        // Retrieve the selected room availability filter
        const availability = url.searchParams.get("availability") || "";

        // Get hotel records that match the selected search and filters
        const hotels = await getHotels({ search, starRating, availability });
        
        // Identify the currently authenticated user, if one exists
        const user = await getAuthenticatedUser(request);

        // Check whether the visitor has management permissions
        const canManage = hasManagementAccess(user);

        // Display hotels for both public users and staff
        return render(() => hotelsView(hotels, {
            search,
            starRating,
            availability
        }, canManage), canManage, user);

    }
    catch (error) {

        // Log errors that occur when retrieving hotel information
        console.error("Error fetching hotels:", error);

        // Inform the user that the hotel list could not be loaded
        return new Response("Unable to load hotels", { status: 500 });

    }
}
