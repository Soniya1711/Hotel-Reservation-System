import {
    assert,
    assertEquals,
    assertRejects
} from "jsr:@std/assert";

// Prevent tests from running against the original database
if (Deno.env.get("DB_NAME") !== "hotels_management_test") {
    throw new Error(
        "Hotel model tests must use hotels_management_test."
    );
}

// Import the actual hotel model methods
const {
    default: getHotels,
    addHotel,
    getHotelById,
    updateHotel,
    deleteHotel,
    hotelExists
} = await import("../app/models/hotels.js");

// Import the shared database connection
const { default: db } = await import("../app/db.js");


// ==========================================
// SAMPLE HOTEL INFORMATION
// ==========================================

function validHotel(overrides = {}) {
    return {
        hotel_name: "Test Grand Hotel",
        location: "Copenhagen",
        star_rating: 4,
        available_rooms: 1,
        available_date: "2027-01-15",
        image_path: "https://example.com/hotel.jpg",
        ...overrides
    };
}


// ==========================================
// HOTEL MODEL TESTS
// ==========================================

Deno.test("Hotel model tests", async (t) => {

    let hotelId;
    let secondHotelId;
    let safeToClean = false;

    try {

        // Verify that the correct database is connected
        const [databaseRows] = await db.execute(
            "SELECT DATABASE() AS database_name"
        );

        assertEquals(
            databaseRows[0].database_name,
            "hotels_management_test"
        );

        // Require an empty testing table
        const existingHotels = await getHotels();

        assertEquals(
            existingHotels.length,
            0,
            "The testing hotels table must be empty."
        );

        safeToClean = true;


        // ==========================================
        // 1. ADD HOTEL TESTS
        // ==========================================

        await t.step(
            "Add hotel - Valid information | Accepted | Accepted",
            async () => {

                await addHotel(validHotel());

                const hotels = await getHotels();

                assertEquals(hotels.length, 1);

                const hotel = hotels[0];

                assertEquals(
                    hotel.hotel_name,
                    "Test Grand Hotel"
                );

                assertEquals(
                    hotel.location,
                    "Copenhagen"
                );

                assertEquals(hotel.star_rating, 4);
                assertEquals(hotel.available_rooms, 1);

                assertEquals(
                    hotel.image_path,
                    "https://example.com/hotel.jpg"
                );

                hotelId = hotel.hotel_id;

                assert(hotelId > 0);
            }
        );


        await t.step(
            "Add hotel - Duplicate information | Rejected | Rejected",
            async () => {

                const error = await assertRejects(
                    () => addHotel(validHotel())
                );

                assertEquals(error.code, "ER_DUP_ENTRY");

                const hotels = await getHotels();

                assertEquals(hotels.length, 1);
            }
        );


        await t.step(
            "Add hotel - Different location | Accepted | Accepted",
            async () => {

                await addHotel(validHotel({
                    location: "Aarhus",
                    star_rating: 3,
                    available_rooms: 0
                }));

                const hotels = await getHotels({
                    search: "Aarhus"
                });

                assertEquals(hotels.length, 1);

                secondHotelId = hotels[0].hotel_id;

                assert(secondHotelId > 0);
                assert(secondHotelId !== hotelId);
            }
        );


        // ==========================================
        // 2. GET HOTELS TESTS
        // ==========================================

        await t.step(
            "Get hotels - All records | 2 records | 2 records",
            async () => {

                const hotels = await getHotels();

                assertEquals(hotels.length, 2);
            }
        );


        await t.step(
            "Search hotels - Hotel name | 2 matches | 2 matches",
            async () => {

                const hotels = await getHotels({
                    search: "Test Grand Hotel"
                });

                assertEquals(hotels.length, 2);

                assert(hotels.every(
                    hotel =>
                        hotel.hotel_name === "Test Grand Hotel"
                ));
            }
        );


        await t.step(
            "Search hotels - Partial name | 2 matches | 2 matches",
            async () => {

                const hotels = await getHotels({
                    search: "Grand"
                });

                assertEquals(hotels.length, 2);
            }
        );


        await t.step(
            "Search hotels - Location | 1 match | 1 match",
            async () => {

                const hotels = await getHotels({
                    search: "Copenhagen"
                });

                assertEquals(hotels.length, 1);

                assertEquals(
                    hotels[0].hotel_id,
                    hotelId
                );
            }
        );


        await t.step(
            "Search hotels - Nonexistent hotel | No matches | No matches",
            async () => {

                const hotels = await getHotels({
                    search: "Nonexistent Hotel"
                });

                assertEquals(hotels.length, 0);
            }
        );


        await t.step(
            "Search hotels - Empty search | 2 records | 2 records",
            async () => {

                const hotels = await getHotels({
                    search: ""
                });

                assertEquals(hotels.length, 2);
            }
        );


        await t.step(
            "Search hotels - Extra whitespace | 1 match | 1 match",
            async () => {

                const hotels = await getHotels({
                    search: "  Copenhagen  "
                });

                assertEquals(hotels.length, 1);
                assertEquals(hotels[0].hotel_id, hotelId);
            }
        );


        await t.step(
            "Filter hotels - Star rating | 1 match | 1 match",
            async () => {

                const hotels = await getHotels({
                    starRating: "4"
                });

                assertEquals(hotels.length, 1);
                assertEquals(hotels[0].star_rating, 4);
                assertEquals(hotels[0].hotel_id, hotelId);
            }
        );


        await t.step(
            "Filter hotels - Available rooms | 1 match | 1 match",
            async () => {

                const hotels = await getHotels({
                    availability: "available"
                });

                assertEquals(hotels.length, 1);
                assertEquals(hotels[0].available_rooms, 1);
                assertEquals(hotels[0].hotel_id, hotelId);
            }
        );


        await t.step(
            "Filter hotels - Unavailable rooms | 1 match | 1 match",
            async () => {

                const hotels = await getHotels({
                    availability: "unavailable"
                });

                assertEquals(hotels.length, 1);
                assertEquals(hotels[0].available_rooms, 0);

                assertEquals(
                    hotels[0].hotel_id,
                    secondHotelId
                );
            }
        );


        await t.step(
            "Filter hotels - Combined filters | 1 match | 1 match",
            async () => {

                const hotels = await getHotels({
                    search: "Copenhagen",
                    starRating: "4",
                    availability: "available"
                });

                assertEquals(hotels.length, 1);
                assertEquals(hotels[0].hotel_id, hotelId);
            }
        );


        await t.step(
            "Filter hotels - Conflicting filters | No matches | No matches",
            async () => {

                const hotels = await getHotels({
                    search: "Copenhagen",
                    starRating: "3",
                    availability: "unavailable"
                });

                assertEquals(hotels.length, 0);
            }
        );


        await t.step(
            "Search hotels - SQL injection input | No matches | No matches",
            async () => {

                const hotels = await getHotels({
                    search: "' OR 1=1 --"
                });

                assertEquals(hotels.length, 0);

                const allHotels = await getHotels();

                assertEquals(allHotels.length, 2);
            }
        );


        // ==========================================
        // 3. GET HOTEL BY ID TESTS
        // ==========================================

        await t.step(
            "Get hotel by ID - Existing ID | Found | Found",
            async () => {

                const hotel = await getHotelById(hotelId);

                assert(hotel);

                assertEquals(hotel.hotel_id, hotelId);

                assertEquals(
                    hotel.hotel_name,
                    "Test Grand Hotel"
                );
            }
        );


        await t.step(
            "Get hotel by ID - Nonexistent ID | Not found | Not found",
            async () => {

                const hotel = await getHotelById(-1);

                assertEquals(hotel, undefined);
            }
        );


        // ==========================================
        // 4. DUPLICATE HOTEL CHECK TESTS
        // ==========================================

        await t.step(
            "Hotel exists - Existing hotel | True | True",
            async () => {

                const result = await hotelExists(
                    "Test Grand Hotel",
                    "Copenhagen"
                );

                assertEquals(result, true);
            }
        );


        await t.step(
            "Hotel exists - Nonexistent hotel | False | False",
            async () => {

                const result = await hotelExists(
                    "Nonexistent Hotel",
                    "Copenhagen"
                );

                assertEquals(result, false);
            }
        );


        await t.step(
            "Hotel exists - Different location | False | False",
            async () => {

                const result = await hotelExists(
                    "Test Grand Hotel",
                    "Odense"
                );

                assertEquals(result, false);
            }
        );


        await t.step(
            "Hotel exists - Case insensitive | True | True",
            async () => {

                const result = await hotelExists(
                    "TEST GRAND HOTEL",
                    "copenhagen"
                );

                assertEquals(result, true);
            }
        );


        await t.step(
            "Hotel exists - Extra whitespace | True | True",
            async () => {

                const result = await hotelExists(
                    "  Test Grand Hotel  ",
                    "  Copenhagen  "
                );

                assertEquals(result, true);
            }
        );


        await t.step(
            "Hotel exists - Exclude current hotel | False | False",
            async () => {

                const result = await hotelExists(
                    "Test Grand Hotel",
                    "Copenhagen",
                    hotelId
                );

                assertEquals(result, false);
            }
        );


        await t.step(
            "Hotel exists - Another existing hotel | True | True",
            async () => {

                const result = await hotelExists(
                    "Test Grand Hotel",
                    "Aarhus",
                    hotelId
                );

                assertEquals(result, true);
            }
        );


        // ==========================================
        // 5. UPDATE HOTEL TESTS
        // ==========================================

        await t.step(
            "Update hotel - Valid information | Updated | Updated",
            async () => {

                await updateHotel(
                    hotelId,
                    validHotel({
                        hotel_name: "Updated Grand Hotel",
                        location: "Odense",
                        star_rating: 5,
                        available_rooms: 0,
                        available_date: "2027-02-20",
                        image_path:
                            "https://example.com/updated.jpg"
                    })
                );

                const hotel = await getHotelById(hotelId);

                assertEquals(
                    hotel.hotel_name,
                    "Updated Grand Hotel"
                );

                assertEquals(hotel.location, "Odense");
                assertEquals(hotel.star_rating, 5);
                assertEquals(hotel.available_rooms, 0);

                assertEquals(
                    hotel.image_path,
                    "https://example.com/updated.jpg"
                );

                const [rows] = await db.execute(
                    `SELECT DATE_FORMAT(
                        available_date, '%Y-%m-%d'
                    ) AS available_date
                    FROM hotels WHERE hotel_id = ?`,
                    [hotelId]
                );

                assertEquals(
                    rows[0].available_date,
                    "2027-02-20"
                );
            }
        );


        await t.step(
            "Update hotel - Duplicate information | Rejected | Rejected",
            async () => {

                const error = await assertRejects(
                    () => updateHotel(
                        hotelId,
                        validHotel({
                            location: "Aarhus"
                        })
                    )
                );

                assertEquals(error.code, "ER_DUP_ENTRY");

                const hotel = await getHotelById(hotelId);

                assertEquals(
                    hotel.hotel_name,
                    "Updated Grand Hotel"
                );

                assertEquals(hotel.location, "Odense");
            }
        );


        await t.step(
            "Update hotel - Nonexistent ID | No changes | No changes",
            async () => {

                const before = await getHotels();

                await updateHotel(
                    -1,
                    validHotel({
                        hotel_name: "Invalid Update"
                    })
                );

                const after = await getHotels();

                before.sort((a, b) => a.hotel_id - b.hotel_id);
                after.sort((a, b) => a.hotel_id - b.hotel_id);

                assertEquals(after, before);
            }
        );


        // ==========================================
        // 6. DELETE HOTEL TESTS
        // ==========================================

        await t.step(
            "Delete hotel - Existing ID | Deleted | Deleted",
            async () => {

                await deleteHotel(hotelId);

                const hotel = await getHotelById(hotelId);

                assertEquals(hotel, undefined);

                const hotels = await getHotels();

                assertEquals(hotels.length, 1);

                assertEquals(
                    hotels[0].hotel_id,
                    secondHotelId
                );
            }
        );


        await t.step(
            "Delete hotel - Nonexistent ID | No changes | No changes",
            async () => {

                const before = await getHotels();

                await deleteHotel(-1);

                const after = await getHotels();

                assertEquals(after, before);
            }
        );


        await t.step(
            "Delete hotel - Last record | Empty table | Empty table",
            async () => {

                await deleteHotel(secondHotelId);

                const hotels = await getHotels();

                assertEquals(hotels.length, 0);
            }
        );

    } finally {

        // Clean up only the dedicated testing table
        // after confirming it was initially empty.
        try {

            if (safeToClean) {
                await db.execute("DELETE FROM hotels");
            }

        } finally {

            // Close the database connection pool
            await db.end();
        }
    }
});