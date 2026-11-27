/*
 * Import the controllers, views and utility functions
 * required to handle different application routes.
 */

// Import all required controllers and application modules

import homeController from "./controllers/home.js";
import hotelsController from "./controllers/hotels.js"
import addHotelController from "./controllers/addhotel.js";
import editHotelController from "./controllers/edithotel.js";
import addHotelView from "./views/addhotel.js";
import deleteHotelController from "./controllers/deletehotel.js";
import roomsController from "./controllers/rooms.js";
import addRoomController from "./controllers/addroom.js";
import editRoomController from "./controllers/editroom.js";
import deleteRoomController from "./controllers/deleteroom.js";
import addBookingController from "./controllers/addbooking.js";
import dashboardController from "./controllers/dashboard.js";
import bookingConfirmationController from "./controllers/bookingconfirmation.js";
import bookingsController from "./controllers/bookings.js";
import editBookingController from "./controllers/editbooking.js";
import cancelBookingController from "./controllers/cancelbooking.js";
import updateBookingStatusController from "./controllers/updatebookingstatus.js";
import hotelDetailsController from "./controllers/hoteldetails.js";
import loginController from "./controllers/login.js";
import { getAuthenticatedUser, hasManagementAccess } from "./utils/auth.js";
import logoutController from "./controllers/logout.js";
import render from "./render.js";
import aboutController from "./controllers/about.js";
import contactController from "./controllers/contact.js";
import manageTripsController from "./controllers/managetrips.js";
import faqController from "./controllers/faq.js";
import customerRegisterController from "./controllers/customerregister.js";
import customerLoginController from "./controllers/customerlogin.js";
import customerLogoutController from "./controllers/customerlogout.js";
import customerDashboardController from "./controllers/customerdashboard.js";


// Handle incoming HTTP requests and direct them to the correct controller.
// This function acts as the central router of the MVC application.
export default async function server(request){

    // Parse the request URL to identify the requested route
    const url = new URL(request.url);


    // ==========================================
    // STATIC FILE ROUTES
    // ==========================================

    // Serve the main stylesheet
    if(url.pathname === "/style.css"){

        // Read the CSS file from the project's root directory.
        const css = await Deno.readTextFile("./style.css");

        // Return the stylesheet with the appropriate content type.
        return new Response(css, {headers: {"content-type": "text/css"}});

    }


    // Serve the management portal stylesheet
    if (url.pathname === "/assets/admin.css" &&
        request.method === "GET") {

        // Read the admin stylesheet using a path relative to this module.
        const css = await Deno.readTextFile(
            new URL("../assets/admin.css", import.meta.url)
        );

        // Return the stylesheet using UTF-8 character encoding.
        return new Response(css, {
            headers: {
                "Content-Type": "text/css; charset=utf-8"
            }
        });
    }


    // Serve the hotel's background image
    if (url.pathname === "/Hotel-back.jpg") {

        try {

            // Read the background image as binary data.
            const image = await Deno.readFile(
                "./Hotel-back.jpg"
            );

            // Return the image with the JPEG content type.
            return new Response(image, {
                headers: {
                    "Content-Type": "image/jpeg"
                }
            });

        } catch (error) {

            // Log the error and return a 404 response if the image cannot be loaded.
            console.error("Image loading error:", error);

            return new Response("Image file not found", {
                status: 404
            });
        }
    }


    // Serve uploaded hotel images from the uploads directory
    if (url.pathname.startsWith("/uploads/")) {

        try {

            // Extract the requested filename from the URL.
            const filename = url.pathname.replace("/uploads/", "");

            // Validate the image filename before accessing the file.
            // Restrict filenames to the supported format and image extensions
            // to prevent access to files outside the uploads directory.
            if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(filename)) {

                return new Response("Invalid image path", {
                    status: 400
                });
            }

            // Read the requested image from the uploads directory.
            const image = await Deno.readFile(`./uploads/${filename}`);

            // Determine the correct content type from the file extension
            const extension = filename.split(".").pop().toLowerCase();

            // Map supported image extensions to their MIME types.
            const contentTypes = {
                jpg: "image/jpeg",
                png: "image/png",
                webp: "image/webp"
            };

            // Return the image with the corresponding content type.
            return new Response(image, {
                headers: {
                    "Content-Type": contentTypes[extension]
                }
            });

        } catch (error) {

            // Handle errors that occur while loading uploaded images.
            console.error("Hotel image loading error:", error);

            return new Response("Hotel image not found", {
                status: 404
            });
        }
    }


    // ==========================================
    // PUBLIC HOTEL ROUTES
    // ==========================================

    // Display the home page
    if(url.pathname ==="/"){

        // Pass the incoming request to the home controller.
        return homeController({ request });

    }


    // Display the list of available hotels
    if (url.pathname === "/hotels") {

        // Delegate hotel listing, searching and filtering to the hotels controller.
        return hotelsController({ request });

    }


    // Display detailed information about a selected hotel(Public)
    if (url.pathname === "/hotel-details" && request.method === "GET") {

        // Retrieve and display the selected hotel's information.
        return await hotelDetailsController(request);

    }


    // ==================================
    // PROTECTED HOTEL MANAGEMENT ROUTES
    // Admin and Staff login required
    // ==================================


    // Display the Add Hotel form
    if (url.pathname === "/add-hotel" && request.method === "GET") {

        // Retrieve the authenticated user from the current session.
        const user = await getAuthenticatedUser(request);

        // Log the authenticated user for debugging purposes.
        console.log("Authenticated user:", user);

        // Redirect users without management permissions to the login page.
        if (!hasManagementAccess(user)) {

            return Response.redirect(
                new URL("/login", request.url),
                303
            );
        }

        // Render the Add Hotel form using the management interface.
        return render(() => addHotelView(), true, user);

    }


    // Process the submitted Add Hotel form
    if (url.pathname === "/hotels/add" && request.method === "POST") {

        // Verify that the user has permission to add a hotel
        const user = await getAuthenticatedUser(request);

        // Reject requests from users without management access.
        if (!hasManagementAccess(user)) {

            return new Response("Please log in to add a hotel.", {
                status: 401
            });
        }

        // Delegate hotel validation and creation to the Add Hotel controller.
        return await addHotelController(request);

    }


    // Display or process the Edit Hotel request
    if (url.pathname === "/hotels/edit") {

        // Check the user's management permissions
        const user = await getAuthenticatedUser(request);

        // Redirect unauthorized users to the staff login page.
        if (!hasManagementAccess(user)) {

            return Response.redirect(
                new URL("/login", request.url),
                303
            );
        }

        // Delegate displaying and updating hotel information to the controller.
        return await editHotelController(request);

    }


    // Process a request to delete a hotel(Protected)
    if (url.pathname === "/hotels/delete" && request.method === "POST") {

        // Only authorised management users can delete hotels
        const user = await getAuthenticatedUser(request);

        // Prevent users without management access from deleting hotels.
        if (!hasManagementAccess(user)) {

            return Response.redirect(
                new URL("/login", request.url),
                303 );

        }

        // Delegate the hotel deletion process to the Delete Hotel controller.
        return await deleteHotelController(request);

    }


    // ==========================================
    // ADMIN AND STAFF AUTHENTICATION ROUTES
    // ==========================================

    // Admin and Staff Login
    if (url.pathname === "/login") {

        // Delegate login form display and credential verification to the controller.
        return await loginController(request);

    }


    // Handle user logout
    if (url.pathname === "/logout") {

        // Delegate the logout process and session termination to the controller.
        return await logoutController(request);

    }


    // ==========================================
    // ROOM ROUTES
    // ==========================================

    // Display all rooms (Public)
    if (url.pathname === "/rooms" && request.method === "GET") {

        // Delegate room listing, searching and filtering to the rooms controller.
        return await roomsController(request);

    }


    // Add room form (Admin/Staff only)
    if (url.pathname === "/rooms/add" && request.method === "GET") {

        // Retrieve the authenticated management user.
        const user = await getAuthenticatedUser(request);

        // Redirect users without management access to the login page.
        if (!hasManagementAccess(user)) {

            return Response.redirect(
                new URL("/login", request.url), 303
            );
        }

        // Display the Add Room form through the controller.
        return await addRoomController(request);

    }


    // Save new room (Admin/Staff only)
    if (url.pathname === "/rooms/add" && request.method === "POST") {

        // Verify the identity of the user submitting the room information.
        const user = await getAuthenticatedUser(request);

        // Reject requests from users without management permissions.
        if (!hasManagementAccess(user)) {

            return new Response("Unauthorised", { status: 401 });

        }

        // Delegate room validation and creation to the Add Room controller.
        return await addRoomController(request);

    }


    // Edit room (Admin/Staff only)
    if (url.pathname === "/rooms/edit") {

        // Retrieve the current authenticated user.
        const user = await getAuthenticatedUser(request);

        // Ensure that only administrators and staff can edit room information.
        if (!hasManagementAccess(user)) {

            return Response.redirect(
                new URL("/login", request.url), 303
            );
        }

        // Delegate displaying and processing the Edit Room form to the controller.
        return await editRoomController(request);

    }


    // Delete room (Admin/Staff only)
    if (url.pathname === "/rooms/delete" &&
        request.method === "POST") {

        // Retrieve the authenticated user before processing the deletion request.
        const user = await getAuthenticatedUser(request);

        // Prevent unauthorized users from deleting room records.
        if (!hasManagementAccess(user)) {

            return new Response("Unauthorised", { status: 401 });

        }

        // Delegate the room deletion process to the Delete Room controller.
        return await deleteRoomController(request);

    }


    // ==========================================
    // BOOKING ROUTES
    // ==========================================

    // Customer booking
    if (url.pathname === "/bookings/add" &&
        ["GET", "POST"].includes(request.method)) {

        // GET displays the reservation form.
        // POST processes the submitted reservation information.
        // The controller handles customer authentication and booking validation.
        return await addBookingController(request);

    }


    // Booking confirmation
    if (url.pathname === "/bookings/confirmation" &&
        request.method === "GET") {

        // Display the reservation confirmation and booking reference.
        return await bookingConfirmationController(request);

    }


    // Booking management
    if (url.pathname === "/bookings" &&
        request.method === "GET") {

        // Delegate booking listing, filtering and management access checks
        // to the bookings controller.
        return await bookingsController(request);

    }


    // Edit booking
    if (url.pathname === "/bookings/edit" &&
        ["GET", "POST"].includes(request.method)) {

        // GET displays the existing reservation information.
        // POST processes the updated reservation information.
        return await editBookingController(request);

    }


    // Cancel booking
    if (url.pathname === "/bookings/cancel" &&
        request.method === "POST") {

        // Delegate authorization and booking cancellation to the controller.
        return await cancelBookingController(request);

    }


    // Update booking status
    if (url.pathname === "/bookings/status" &&
        request.method === "POST") {

        // Delegate authorization and booking status validation to the controller.
        return await updateBookingStatusController(request);

    }


    // Serve booking JavaScript
    if (url.pathname === "/assets/booking.js" &&
        request.method === "GET") {

        // Read the client-side JavaScript file used to calculate booking prices.
        const content = await Deno.readFile(
            new URL("../assets/booking.js", import.meta.url)
        );

        // Return the JavaScript file with the appropriate content type.
        return new Response(content, {
            headers: {
                "Content-Type": "text/javascript; charset=utf-8"
            }
        });

    }


    // ==========================================
    // MANAGEMENT DASHBOARD ROUTE
    // ==========================================

    // Protected Admin and Staff dashboard
    if (url.pathname === "/admin/dashboard" &&
        request.method === "GET") {

        // Delegate authentication, authorization and dashboard statistics
        // to the management dashboard controller.
        return await dashboardController(request);

    }


    // ==========================================
    // CUSTOMER SUPPORT ROUTES
    // ==========================================

    // About Us
    if (
        url.pathname === "/about" &&
        request.method === "GET"
    ) {

        // Display information about the hotel reservation system.
        return aboutController();

    }


    // Contact Customer Service
    if (
        url.pathname === "/contact" &&
        request.method === "GET"
    ) {

        // Display customer support and contact information.
        return contactController();

    }


    // Frequently Asked Questions
    if (
        url.pathname === "/faq" &&
        request.method === "GET"
    ) {

        // Display common questions and answers about the reservation system.
        return faqController();

    }


    // Manage Your Trips - Public customer access
    if (
        url.pathname === "/manage-trips" &&
        (
            request.method === "GET" ||
            request.method === "POST"
        )
    ) {

        // GET displays the booking lookup form.
        // POST searches for a reservation using the submitted booking details.
        return manageTripsController(request);

    }


    // ==========================================
    // CUSTOMER AUTHENTICATION ROUTES
    // ==========================================

    // Customer registration
    if (
        url.pathname === "/customer/register" &&
        (
            request.method === "GET" ||
            request.method === "POST"
        )
    ) {

        // GET displays the customer registration form.
        // POST processes registration and creates a customer account.
        return customerRegisterController(request);

    }


    // Customer login
    if (
        url.pathname === "/customer/login" &&
        (
            request.method === "GET" ||
            request.method === "POST"
        )
    ) {

        // GET displays the customer login form.
        // POST verifies customer credentials and establishes a customer session.
        return customerLoginController(request);

    }


    // Customer logout
    if (
        url.pathname === "/customer/logout" &&
        request.method === "POST"
    ) {

        // Delegate customer session termination to the logout controller.
        return customerLogoutController(request);

    }


    // ==========================================
    // CUSTOMER DASHBOARD ROUTE
    // ==========================================

    // Customer dashboard
    if (
        url.pathname === "/customer/dashboard" &&
        request.method === "GET"
    ) {

        // Delegate customer authentication and retrieval of personal
        // account information and reservation history to the controller.
        return customerDashboardController(request);

    }


    /*
     * HANDLE UNKNOWN ROUTES
     * Return a 404 response when no matching route is found.
     */

    return new Response("Page Not Found", {
        status: 404
    });

}