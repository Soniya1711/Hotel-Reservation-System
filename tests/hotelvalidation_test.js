
/*
 * HOTEL VALIDATION TESTS
 * Automated unit tests for hotel validation.
 * Tests valid data, invalid data and boundary values.
 */

import { assertEquals } from "jsr:@std/assert";
import {
    validateHotel,
    readHotelForm
} from "../app/utils/hotelvalidation.js";


// Create valid hotel data for testing.
// Individual tests override only the field being tested.

function validHotel(overrides = {}) {
    return {
        hotel_name: "Grand Hotel",
        location: "Copenhagen",
        star_rating: 4,
        available_rooms: "1",
        available_date: "2027-01-15",
        image_path: "https://example.com/hotel.jpg",
        ...overrides
    };
}


// ========================================
// 1. VALID HOTEL INFORMATION
// ========================================

Deno.test("Valid hotel information", () => {
    assertEquals(validateHotel(validHotel()), "");
});


// ========================================
// 2. HOTEL NAME VALIDATION
// ========================================

const nameLengthError =
    "Hotel name must be between 2 and 100 characters.";

const nameFormatError =
    "Hotel name must contain valid letters and may include numbers.";


Deno.test("Hotel name - Extreme Min (empty)", () => {
    assertEquals(
        validateHotel(validHotel({ hotel_name: "" })),
        nameLengthError
    );
});

Deno.test("Hotel name - Min -1 (1 character)", () => {
    assertEquals(
        validateHotel(validHotel({ hotel_name: "A" })),
        nameLengthError
    );
});

Deno.test("Hotel name - Min boundary (2 characters)", () => {
    assertEquals(
        validateHotel(validHotel({ hotel_name: "AB" })),
        ""
    );
});

Deno.test("Hotel name - Min +1 (3 characters)", () => {
    assertEquals(
        validateHotel(validHotel({ hotel_name: "ABC" })),
        ""
    );
});

Deno.test("Hotel name - Max -1 (99 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            hotel_name: "A".repeat(99)
        })),
        ""
    );
});

Deno.test("Hotel name - Max boundary (100 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            hotel_name: "A".repeat(100)
        })),
        ""
    );
});

Deno.test("Hotel name - Max +1 (101 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            hotel_name: "A".repeat(101)
        })),
        nameLengthError
    );
});

Deno.test("Hotel name - Mid (51 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            hotel_name: "A".repeat(51)
        })),
        ""
    );
});

Deno.test("Hotel name - Extreme Max (1000 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            hotel_name: "A".repeat(1000)
        })),
        nameLengthError
    );
});

Deno.test("Hotel name - Invalid special characters", () => {
    assertEquals(
        validateHotel(validHotel({ hotel_name: "@#$%" })),
        nameFormatError
    );
});

Deno.test("Hotel name - Letters and numbers", () => {
    assertEquals(
        validateHotel(validHotel({
            hotel_name: "Hotel 123"
        })),
        ""
    );
});

Deno.test("Hotel name - Numbers only", () => {
    assertEquals(
        validateHotel(validHotel({ hotel_name: "12345" })),
        nameFormatError
    );
});

Deno.test("Hotel name - Hyphen and apostrophe", () => {
    assertEquals(
        validateHotel(validHotel({
            hotel_name: "King's Grand-Hotel"
        })),
        ""
    );
});


// ========================================
// 3. LOCATION VALIDATION
// ========================================

const locationLengthError =
    "Location must be between 2 and 100 characters.";

const locationFormatError =
    "Location must contain valid letters.";


Deno.test("Location - Extreme Min (empty)", () => {
    assertEquals(
        validateHotel(validHotel({ location: "" })),
        locationLengthError
    );
});

Deno.test("Location - Min -1 (1 character)", () => {
    assertEquals(
        validateHotel(validHotel({ location: "A" })),
        locationLengthError
    );
});

Deno.test("Location - Min boundary (2 characters)", () => {
    assertEquals(
        validateHotel(validHotel({ location: "AB" })),
        ""
    );
});

Deno.test("Location - Min +1 (3 characters)", () => {
    assertEquals(
        validateHotel(validHotel({ location: "ABC" })),
        ""
    );
});

Deno.test("Location - Max -1 (99 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            location: "A".repeat(99)
        })),
        ""
    );
});

Deno.test("Location - Max boundary (100 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            location: "A".repeat(100)
        })),
        ""
    );
});

Deno.test("Location - Max +1 (101 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            location: "A".repeat(101)
        })),
        locationLengthError
    );
});

Deno.test("Location - Mid (51 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            location: "A".repeat(51)
        })),
        ""
    );
});

Deno.test("Location - Extreme Max (1000 characters)", () => {
    assertEquals(
        validateHotel(validHotel({
            location: "A".repeat(1000)
        })),
        locationLengthError
    );
});

Deno.test("Location - Invalid numbers", () => {
    assertEquals(
        validateHotel(validHotel({
            location: "Copenhagen123"
        })),
        locationFormatError
    );
});

Deno.test("Location - Numbers only", () => {
    assertEquals(
        validateHotel(validHotel({ location: "12345" })),
        locationFormatError
    );
});

Deno.test("Location - Invalid special characters", () => {
    assertEquals(
        validateHotel(validHotel({ location: "@#$%" })),
        locationFormatError
    );
});

Deno.test("Location - Unicode letters", () => {
    assertEquals(
        validateHotel(validHotel({ location: "København" })),
        ""
    );
});


// ========================================
// 4. STAR RATING VALIDATION
// ========================================

const starError = "Star rating must be between 1 and 5.";


Deno.test("Star rating - Extreme Min (-100)", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: -100 })),
        starError
    );
});

Deno.test("Star rating - Min -1 (0)", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: 0 })),
        starError
    );
});

Deno.test("Star rating - Min boundary (1)", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: 1 })),
        ""
    );
});

Deno.test("Star rating - Min +1 (2)", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: 2 })),
        ""
    );
});

Deno.test("Star rating - Max -1 (4)", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: 4 })),
        ""
    );
});

Deno.test("Star rating - Max boundary (5)", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: 5 })),
        ""
    );
});

Deno.test("Star rating - Max +1 (6)", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: 6 })),
        starError
    );
});

Deno.test("Star rating - Mid (3)", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: 3 })),
        ""
    );
});

Deno.test("Star rating - Extreme Max (100)", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: 100 })),
        starError
    );
});

Deno.test("Star rating - Invalid data type", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: "abc" })),
        starError
    );
});

Deno.test("Star rating - Decimal number", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: 3.5 })),
        starError
    );
});

Deno.test("Star rating - Missing value", () => {
    assertEquals(
        validateHotel(validHotel({ star_rating: NaN })),
        starError
    );
});


// ========================================
// 5. ROOM AVAILABILITY VALIDATION
// ========================================

const availabilityError = "Please select room availability.";


Deno.test("Room availability - Unavailable (0)", () => {
    assertEquals(
        validateHotel(validHotel({ available_rooms: "0" })),
        ""
    );
});

Deno.test("Room availability - Available (1)", () => {
    assertEquals(
        validateHotel(validHotel({ available_rooms: "1" })),
        ""
    );
});

Deno.test("Room availability - Below minimum (-1)", () => {
    assertEquals(
        validateHotel(validHotel({ available_rooms: "-1" })),
        availabilityError
    );
});

Deno.test("Room availability - Above maximum (2)", () => {
    assertEquals(
        validateHotel(validHotel({ available_rooms: "2" })),
        availabilityError
    );
});

Deno.test("Room availability - Empty value", () => {
    assertEquals(
        validateHotel(validHotel({ available_rooms: "" })),
        availabilityError
    );
});

Deno.test("Room availability - Invalid text", () => {
    assertEquals(
        validateHotel(validHotel({
            available_rooms: "yes"
        })),
        availabilityError
    );
});

Deno.test("Room availability - Invalid numeric type", () => {
    assertEquals(
        validateHotel(validHotel({ available_rooms: 1 })),
        availabilityError
    );
});


// ========================================
// 6. AVAILABLE DATE VALIDATION
// ========================================

const dateError = "Please enter a valid date.";


Deno.test("Available date - Valid date", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "2027-01-15"
        })),
        ""
    );
});

Deno.test("Available date - Empty value", () => {
    assertEquals(
        validateHotel(validHotel({ available_date: "" })),
        dateError
    );
});

Deno.test("Available date - Invalid format", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "15/01/2027"
        })),
        dateError
    );
});

Deno.test("Available date - Invalid month", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "2027-13-01"
        })),
        dateError
    );
});

Deno.test("Available date - Invalid day", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "2027-01-32"
        })),
        dateError
    );
});

Deno.test("Available date - February 30", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "2027-02-30"
        })),
        dateError
    );
});

Deno.test("Available date - Valid leap year", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "2028-02-29"
        })),
        ""
    );
});

Deno.test("Available date - Invalid leap year", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "2027-02-29"
        })),
        dateError
    );
});

Deno.test("Available date - Invalid text", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "tomorrow"
        })),
        dateError
    );
});

Deno.test("Available date - First day of month", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "2027-01-01"
        })),
        ""
    );
});

Deno.test("Available date - Last day of month", () => {
    assertEquals(
        validateHotel(validHotel({
            available_date: "2027-01-31"
        })),
        ""
    );
});


// ========================================
// 7. IMAGE URL VALIDATION
// ========================================

const imageError = "Please enter a valid hotel image URL.";

const protocolError = "Image URL must use HTTP or HTTPS.";


Deno.test("Image URL - Valid HTTPS", () => {
    assertEquals(
        validateHotel(validHotel({
            image_path: "https://example.com/hotel.jpg"
        })),
        ""
    );
});

Deno.test("Image URL - Valid HTTP", () => {
    assertEquals(
        validateHotel(validHotel({
            image_path: "http://example.com/hotel.jpg"
        })),
        ""
    );
});

Deno.test("Image URL - Empty value", () => {
    assertEquals(
        validateHotel(validHotel({ image_path: "" })),
        imageError
    );
});

Deno.test("Image URL - Invalid URL", () => {
    assertEquals(
        validateHotel(validHotel({
            image_path: "invalid-url"
        })),
        imageError
    );
});

Deno.test("Image URL - Unsupported FTP protocol", () => {
    assertEquals(
        validateHotel(validHotel({
            image_path: "ftp://example.com/hotel.jpg"
        })),
        protocolError
    );
});

Deno.test("Image URL - Unsupported JavaScript protocol", () => {
    assertEquals(
        validateHotel(validHotel({
            image_path: "javascript:alert(1)"
        })),
        protocolError
    );
});

Deno.test("Image URL - Relative file path", () => {
    assertEquals(
        validateHotel(validHotel({
            image_path: "/images/hotel.jpg"
        })),
        imageError
    );
});


// ========================================
// 8. HOTEL FORM NORMALIZATION
// ========================================

Deno.test("Read hotel form - Normalize submitted data", () => {

    const formData = new FormData();

    formData.set("hotel_name", "  Grand   Hotel  ");
    formData.set("location", "  Copenhagen  ");
    formData.set("star_rating", "4");
    formData.set("available_rooms", "1");
    formData.set("available_date", "2027-01-15");
    formData.set(
        "image_path",
        "  https://example.com/hotel.jpg  "
    );

    const hotel = readHotelForm(formData);

    assertEquals(hotel, {
        hotel_name: "Grand Hotel",
        location: "Copenhagen",
        star_rating: 4,
        available_rooms: "1",
        available_date: "2027-01-15",
        image_path: "https://example.com/hotel.jpg"
    });
});

Deno.test("Read hotel form - Missing fields", () => {

    const formData = new FormData();

    const hotel = readHotelForm(formData);

    assertEquals(hotel, {
        hotel_name: "",
        location: "",
        star_rating: 0,
        available_rooms: "",
        available_date: "",
        image_path: ""
    });
});
