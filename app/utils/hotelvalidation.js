/*
 * HOTEL VALIDATION UTILITY
 * Handles the retrieval, normalization and validation of hotel information
 * submitted through the Add Hotel and Edit Hotel forms.
 * Ensures that hotel information meets the required validation rules
 * before being stored in the database.
 */

// Retrieve and clean hotel form information

export function readHotelForm(formData) {

    // Extract the submitted form values and convert them
    // into the appropriate data types.
    return {

        // Retrieve the hotel name, remove surrounding whitespace
        // and replace consecutive whitespace characters with a single space.
        hotel_name: String(
            formData.get("hotel_name") ?? ""
        ).trim().replace(/\s+/g, " "),

        // Retrieve and normalize the hotel location.
        location: String(
            formData.get("location") ?? ""
        ).trim().replace(/\s+/g, " "),

        // Convert the selected star rating into a numeric value.
        star_rating: Number(
            formData.get("star_rating")
        ),

        // Retrieve the selected room availability status as a string.
        available_rooms: String(
            formData.get("available_rooms") ?? ""
        ),

        // Retrieve the selected availability date as a string.
        available_date: String(
            formData.get("available_date") ?? ""
        ),

        // Retrieve the hotel image URL and remove surrounding whitespace.
        image_path: String(
            formData.get("image_path") ?? ""
        ).trim()

    };

}


// Validate hotel information
// Return an error message when a validation rule fails,
// or an empty string when all validation checks pass.

export function validateHotel(hotel) {

    // Validate hotel name
    // Ensure the hotel name contains between 2 and 100 characters.

    if (
        hotel.hotel_name.length < 2 ||
        hotel.hotel_name.length > 100
    ) {

        return "Hotel name must be between 2 and 100 characters.";

    }


    // Validate location
    // Ensure the hotel location contains between 2 and 100 characters.

    if (
        hotel.location.length < 2 ||
        hotel.location.length > 100
    ) {

        return "Location must be between 2 and 100 characters.";

    }


    // Validate permitted characters

    // Allow hotel names to contain Unicode letters, numbers,
    // combining marks, whitespace, apostrophes and hyphens.

    const hotelNamePattern = /^[\p{L}\p{M}\p{N}\s'-]+$/u;
    

    // Ensure that the submitted text contains at least one Unicode letter.
    const containsLetter = /\p{L}/u;

    // Reject hotel names containing unsupported characters
    // or names that do not contain any letters.
    if (
        !hotelNamePattern.test(hotel.hotel_name)  ||
        !containsLetter.test(hotel.hotel_name)
    ) {

        return "Hotel name must contain valid letters and may include numbers.";

    }

    // Validate location characters.

    // Allow locations to contain Unicode letters, combining marks,
   // whitespace, apostrophes and hyphens, but not numbers.
    const textPattern = /^[\p{L}\p{M}\s'-]+$/u;
    
    if (
        !textPattern.test(hotel.location) ||
        !containsLetter.test(hotel.location)
    ) {

        return "Location must contain valid letters.";

    }


    // Validate star rating
    // Ensure the rating is a whole number between 1 and 5.

    if (
        !Number.isInteger(hotel.star_rating) ||
        hotel.star_rating < 1 ||
        hotel.star_rating > 5
    ) {

        return "Star rating must be between 1 and 5.";

    }


    // Validate room availability
    // Accept only "0" for unavailable rooms or "1" for available rooms.

    if (
        hotel.available_rooms !== "0" &&
        hotel.available_rooms !== "1"
    ) {

        return "Please select room availability.";

    }


    // Validate available date
    // Ensure the submitted date follows the YYYY-MM-DD format.

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(
            hotel.available_date
        )
    ) {

        return "Please enter a valid date.";

    }

    // Convert the submitted date into a UTC Date object
    // to avoid local time zone differences.
    const date = new Date(
        `${hotel.available_date}T00:00:00Z`
    );

    // Check whether the date is valid and matches the original input.
    // This prevents invalid calendar dates from being accepted,
    // such as February 30.
    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !==
            hotel.available_date
    ) {

        return "Please enter a valid date.";

    }


    // Validate image URL

    // Declare a variable to store the parsed image URL.
    let imageUrl;

    try {

        // Attempt to convert the submitted image path into a URL object.
        imageUrl = new URL(hotel.image_path);

    } catch {

        // Return a validation error if the submitted URL cannot be parsed.
        return "Please enter a valid hotel image URL.";

    }

    // Restrict image URLs to the HTTP and HTTPS protocols.
    // Reject unsupported URL protocols.
    if (
        !["http:", "https:"].includes(
            imageUrl.protocol
        )
    ) {

        return "Image URL must use HTTP or HTTPS.";

    }


    // No validation errors
    // Return an empty string to indicate successful validation.

    return "";

}