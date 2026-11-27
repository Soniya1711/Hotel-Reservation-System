// Import the hotel retrieval function from the hotel model
import { getHotelById } from "../models/hotels.js";

// Import the shared page renderer and hotel details view
import render from "../render.js";
import hotelDetailsView from "../views/hoteldetails.js";

// Import authentication and authorization functions
import { getAuthenticatedUser, hasManagementAccess } from "../utils/auth.js";

// Handle requests for displaying individual hotel details
export default async function hotelDetailsController(request) {

    try {

        // Create a URL object to access the request's query parameters
        const url = new URL(request.url);

        // Retrieve the hotel ID from the URL
        const hotelId = url.searchParams.get("id");

        // Retrieve the selected hotel's information from the database
        const hotel = await getHotelById(hotelId);

        // Log the retrieved hotel information for debugging purposes
        console.log("Hotel received by controller:", hotel);
        
        // Return a 404 response if the requested hotel does not exist
        if (!hotel) {
            return new Response("Hotel not found", { status: 404 });
        }

        // Identify the currently authenticated visitor, if one exists
        const user = await getAuthenticatedUser(request);

        // Determine whether the visitor has permission to manage hotel records
        const canManage = hasManagementAccess(user);
        
       // Render hotel details page for public visitors and staff
        return render(() => hotelDetailsView(hotel, canManage), canManage, user);

        } catch (error) {
        // Log unexpected errors that occur while retrieving or displaying hotel details
        console.error("Error displaying hotel details:", error);

        // Return an HTTP 500 response if the hotel details page cannot be displayed
        return new Response("Unable to display hotel details", {
            status: 500
        });

    }
}
