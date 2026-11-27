// Import the function used to delete hotel records from the database
import { deleteHotel } from "../models/hotels.js";
// This controller handles deleting hotel records from the system
export default async function deleteHotelController(request) {

    try {
         // Get form data from POST request
        const formData = await request.formData();

        // Retrieve hotel ID selected for deletion
        const hotelId = formData.get("hotel_id");
        
         // Check that a valid hotel ID has been provided and contains only digits
        if (!hotelId || !/^\d+$/.test(hotelId)) {
            return new Response("Invalid hotel ID", { 
                
            status: 400 
        });
        }
        // Delete the selected hotel from the database
        await deleteHotel(hotelId);
        // Redirect the user back to the hotel list after successful deletion
        return new Response(null, { status: 303, headers: {  Location: "/hotels" }
        });

    } catch (error) {
         // Log any error that occurs during the deletion process
        console.error("Error deleting hotel:", error);
        // Return an error message if the deletion fails
        return new Response("Unable to delete hotel", { status: 500 });

    }
}
