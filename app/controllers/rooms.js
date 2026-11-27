// Import the room model
import getRooms, {
    getHotelOptions
} from "../models/rooms.js";

// Import the shared renderer and rooms view
import render from "../render.js";
import roomsView from "../views/rooms.js";

// Import authentication functions
import {
    getAuthenticatedUser,
    hasManagementAccess
} from "../utils/auth.js";


// Handle requests for displaying rooms
export default async function roomsController(request) {

    try {

        // Retrieve query parameters from the URL
        const url = new URL(request.url);

        const hotelId = url.searchParams.get("hotelId");

        // Retrieve search and filter values
        const filters = {

            search: url.searchParams.get("search")?.trim() || "",

            roomType: url.searchParams.get("roomType") || "",

            maxPrice: url.searchParams.get("maxPrice") || "",

            capacity: url.searchParams.get("capacity") || "",

            availability:
                url.searchParams.get("availability") || ""
        };

        // Validate hotel ID
        if (hotelId !== null &&
            (!/^\d+$/.test(hotelId) ||
             Number(hotelId) <= 0)) {

            return new Response("Invalid hotel ID", {
                status: 400
            });
        }

        // Validate numeric filters
        if (
            (filters.maxPrice &&
                (!Number.isFinite(Number(filters.maxPrice)) ||
                Number(filters.maxPrice) < 0)) ||

            (filters.capacity &&
                (!Number.isInteger(Number(filters.capacity)) ||
                Number(filters.capacity) < 1))
        ) {
            return new Response("Invalid room filters", {
                status: 400
            });
        }

        // Retrieve rooms using the selected filters
        const rooms = await getRooms(hotelId, filters);

        // Retrieve hotel name even if no rooms match
        let selectedHotel = null;

        if (hotelId) {

            const hotels = await getHotelOptions();

            selectedHotel = hotels.find(
                hotel => Number(hotel.hotel_id) === Number(hotelId)
            );

            if (!selectedHotel) {
                return new Response("Hotel not found", {
                    status: 404
                });
            }
        }

        // Check whether the user is logged in
        const user = await getAuthenticatedUser(request);

        // Check Admin or Staff permissions
        const canManage = hasManagementAccess(user);

        // Render the rooms page
        return render(
            () => roomsView(
                rooms,
                canManage,
                hotelId,
                filters,
                selectedHotel
            ),
            canManage,
            user
        );

    } catch (error) {

        console.error("Error fetching rooms:", error);

        return new Response("Unable to load rooms", {
            status: 500
        });
    }
}