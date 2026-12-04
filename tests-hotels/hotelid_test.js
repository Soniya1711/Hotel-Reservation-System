
import {
    assert,
    assertEquals,
    assertRejects
} from "jsr:@std/assert";
import mysql from "mysql2/promise";

// Connect to the existing MySQL database.
async function connectDatabase() {
    return await mysql.createConnection({
        host: Deno.env.get("DB_HOST"),
        user: Deno.env.get("DB_USER"),
        password: Deno.env.get("DB_PASSWORD"),
        database: Deno.env.get("DB_NAME")
    });
}

// Execute read-only queries and close the connection.
async function queryDatabase(sql) {
    const connection = await connectDatabase();

    try {
        const [rows] = await connection.query(sql);
        return rows;
    } finally {
        await connection.end();
    }
}

// Display test data and expected result.
let currentTestData = "";
let currentExpectedResult = "";

// Store test data and expected result.
function logExpected(testData, expectedResult) {
    currentTestData = String(testData);
    currentExpectedResult = expectedResult;
}

// Display all results on a single line.
function logActual(actualResult) {
    console.log(
        `${currentTestData} | ${currentExpectedResult} | ${actualResult}`
    );
}

// Test 1: Hotel ID is a primary key.
Deno.test("Hotel ID - Primary key constraint", async () => {
    logExpected("hotel_id", "Primary key constraint should exist.");

    const rows = await queryDatabase(
        "SHOW COLUMNS FROM hotels LIKE 'hotel_id'"
    );

    assertEquals(rows.length, 1);

    logActual(`Key = ${rows[0].Key}`);

    assertEquals(rows[0].Key, "PRI");
});

// Test 2: Hotel ID has an integer data type.
Deno.test("Hotel ID - Integer data type", async () => {
    logExpected("hotel_id", "Integer data type (INT).");

    const rows = await queryDatabase(
        "SHOW COLUMNS FROM hotels LIKE 'hotel_id'"
    );

    assertEquals(rows.length, 1);

    logActual(`Data type = ${rows[0].Type}`);

    assert(/^int\b/i.test(rows[0].Type));
});

// Test 3: Hotel ID cannot store NULL.
Deno.test("Hotel ID - NOT NULL constraint", async () => {
    logExpected("hotel_id", "NULL storage should not be allowed.");

    const rows = await queryDatabase(
        "SHOW COLUMNS FROM hotels LIKE 'hotel_id'"
    );

    assertEquals(rows.length, 1);

    logActual(`NULL allowed = ${rows[0].Null}`);

    assertEquals(rows[0].Null, "NO");
});

// Test 4: Hotel ID is configured for automatic generation.
Deno.test("Hotel ID - Auto increment", async () => {
    logExpected("hotel_id", "AUTO_INCREMENT should be enabled.");

    const rows = await queryDatabase(
        "SHOW COLUMNS FROM hotels LIKE 'hotel_id'"
    );

    assertEquals(rows.length, 1);

    logActual(`Extra = ${rows[0].Extra}`);

    assert(rows[0].Extra.includes("auto_increment"));
});

// Test 5: Existing hotel IDs are unique.
Deno.test("Hotel ID - Unique values", async () => {
    const rows = await queryDatabase(
        "SELECT hotel_id FROM hotels"
    );

    assert(rows.length > 0, "No hotel records available");

    const ids = rows.map(row => row.hotel_id);

    logExpected(
        ids.join(", "),
        "All existing hotel IDs should be unique."
    );

    const uniqueCount = new Set(ids).size;

    logActual(
        uniqueCount === ids.length
            ? "All existing hotel IDs are unique."
            : "Duplicate hotel IDs were found."
    );

    assertEquals(uniqueCount, ids.length);
});

// Test 6: Existing hotel IDs are integers.
Deno.test("Hotel ID - Valid integer values", async () => {
    const rows = await queryDatabase(
        "SELECT hotel_id FROM hotels"
    );

    assert(rows.length > 0, "No hotel records available");

    logExpected(
        rows.map(row => row.hotel_id).join(", "),
        "All hotel IDs should contain integer values."
    );

    logActual(
        rows.every(row => Number.isInteger(row.hotel_id))
            ? "All hotel IDs contain integer values."
            : "Invalid integer values were found."
    );

    for (const row of rows) {
        assert(Number.isInteger(row.hotel_id));
    }
});

// Test 7: Existing hotel IDs are positive.
Deno.test("Hotel ID - Positive values", async () => {
    const rows = await queryDatabase(
        "SELECT hotel_id FROM hotels"
    );

    assert(rows.length > 0, "No hotel records available");

    logExpected(
        rows.map(row => row.hotel_id).join(", "),
        "All existing hotel IDs should be greater than zero."
    );

    logActual(
        rows.every(row => row.hotel_id > 0)
            ? "All existing hotel IDs are positive."
            : "Non-positive hotel IDs were found."
    );

    for (const row of rows) {
        assert(row.hotel_id > 0);
    }
});

// Test 8: Existing hotel IDs do not contain NULL.
Deno.test("Hotel ID - No NULL values", async () => {
    const rows = await queryDatabase(
        "SELECT hotel_id FROM hotels"
    );

    assert(rows.length > 0, "No hotel records available");

    logExpected(
        JSON.stringify(rows.map(row => row.hotel_id)),
        "No existing hotel ID should contain NULL."
    );

    logActual(
        rows.every(row => row.hotel_id !== null)
            ? "No NULL hotel IDs were found."
            : "NULL hotel IDs were found."
    );

    for (const row of rows) {
        assert(row.hotel_id !== null);
    }
});

// Test 9: Retrieve a hotel using its primary key.
Deno.test("Hotel ID - Retrieve existing hotel", async () => {
    const connection = await connectDatabase();

    try {
        const [hotels] = await connection.query(
            "SELECT hotel_id FROM hotels LIMIT 1"
        );

        assert(hotels.length > 0, "No hotel records available");

        const hotelId = hotels[0].hotel_id;

        logExpected(
            hotelId,
            "The correct hotel record should be retrieved."
        );

        const [result] = await connection.execute(
            "SELECT * FROM hotels WHERE hotel_id = ?",
            [hotelId]
        );

        logActual(
            result.length === 1 &&
            result[0].hotel_id === hotelId
                ? `Hotel ID ${hotelId} was successfully retrieved.`
                : "The correct hotel record was not retrieved."
        );

        assertEquals(result.length, 1);
        assertEquals(result[0].hotel_id, hotelId);

    } finally {
        await connection.end();
    }
});

// Test 10: Search for a hotel using a NULL ID.
Deno.test("Hotel ID - Retrieve hotel using NULL", async () => {
    logExpected(
        "NULL",
        "No hotel record should be returned."
    );

    const rows = await queryDatabase(
        "SELECT * FROM hotels WHERE hotel_id IS NULL"
    );

    logActual(`${rows.length} hotel records returned.`);

    assertEquals(rows.length, 0);
});

// Create an isolated temporary table for primary key testing.
async function withTemporaryHotelTable(testFunction) {
    const connection = await connectDatabase();

    try {
        // Enable predictable strict validation and auto-increment behaviour.
        await connection.query(
            "SET SESSION sql_mode = 'STRICT_ALL_TABLES'"
        );

        // Copy the existing hotels table structure.
        await connection.query(`
            CREATE TEMPORARY TABLE hotel_id_test
            LIKE hotels
        `);

        await testFunction(connection);

    } finally {
        // Closing the connection removes the temporary table.
        await connection.end();
    }
}

// Insert a hotel into the temporary test table.
async function insertTestHotel(connection, hotelId) {
    const [result] = await connection.execute(`
        INSERT INTO hotel_id_test (
            hotel_id,
            hotel_name,
            location,
            star_rating,
            available_rooms,
            available_date,
            image_path
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
        hotelId,
        crypto.randomUUID(),
        "Copenhagen",
        4,
        1,
        "2027-01-15",
        "https://example.com/hotel.jpg"
    ]);

    return result;
}

// Verify that an explicitly supplied hotel ID is stored.
async function assertHotelIdAccepted(hotelId) {
    await withTemporaryHotelTable(async (connection) => {

        logExpected(hotelId, "Accepted");

        try {
            await insertTestHotel(connection, hotelId);
        } catch (error) {
            logActual(`Rejected - ${error.message}`);
            throw error;
        }

        const [rows] = await connection.execute(
            "SELECT hotel_id FROM hotel_id_test WHERE hotel_id = ?",
            [hotelId]
        );

        logActual(
            rows.length === 1 &&
            rows[0].hotel_id === hotelId
                ? "Accepted"
                : "Inserted value could not be verified."
        );

        assertEquals(rows.length, 1);
        assertEquals(rows[0].hotel_id, hotelId);
    });
}

// Verify that an invalid hotel ID is rejected.
async function assertHotelIdRejected(hotelId, expectedCode) {
    await withTemporaryHotelTable(async (connection) => {

        logExpected(hotelId, "Rejected");

        const error = await assertRejects(async () => {
            try {
                await insertTestHotel(connection, hotelId);
            } catch (error) {
                logActual("Rejected");
                throw error;
            }

            logActual("Accepted");
        });

        assertEquals(error.code, expectedCode);

        const [rows] = await connection.query(
            "SELECT COUNT(*) AS total FROM hotel_id_test"
        );

        assertEquals(Number(rows[0].total), 0);
    });
}

// Test 11: Extreme Min
Deno.test("Hotel ID - Extreme Min (-9999999999)", async () => {
    await assertHotelIdRejected(
        -9999999999,
        "ER_WARN_DATA_OUT_OF_RANGE"
    );
});

// Test 12: Min -1
Deno.test("Hotel ID - Min -1 (-2147483649)", async () => {
    await assertHotelIdRejected(
        -2147483649,
        "ER_WARN_DATA_OUT_OF_RANGE"
    );
});

// Test 13: Min Boundary
Deno.test("Hotel ID - Min Boundary (-2147483648)", async () => {
    await assertHotelIdAccepted(-2147483648);
});

// Test 14: Min +1
Deno.test("Hotel ID - Min +1 (-2147483647)", async () => {
    await assertHotelIdAccepted(-2147483647);
});

// Test 15: Max -1
Deno.test("Hotel ID - Max -1 (2147483646)", async () => {
    await assertHotelIdAccepted(2147483646);
});

// Test 16: Max Boundary
Deno.test("Hotel ID - Max Boundary (2147483647)", async () => {
    await assertHotelIdAccepted(2147483647);
});

// Test 17: Max +1
Deno.test("Hotel ID - Max +1 (2147483648)", async () => {
    await assertHotelIdRejected(
        2147483648,
        "ER_WARN_DATA_OUT_OF_RANGE"
    );
});

// Test 18: Mid
Deno.test("Hotel ID - Mid (1073741824)", async () => {
    await assertHotelIdAccepted(1073741824);
});

// Test 19: Extreme Max
Deno.test("Hotel ID - Extreme Max (9999999999)", async () => {
    await assertHotelIdRejected(
        9999999999,
        "ER_WARN_DATA_OUT_OF_RANGE"
    );
});

// Test 20: Invalid data type
Deno.test("Hotel ID - Invalid data type (abc)", async () => {
    await assertHotelIdRejected(
        "abc",
        "ER_TRUNCATED_WRONG_VALUE_FOR_FIELD"
    );
});

// Test 21: Duplicate primary key
Deno.test("Hotel ID - Duplicate primary key (1)", async () => {
    await withTemporaryHotelTable(async (connection) => {

        logExpected(
            "Duplicate ID (1)",
            "Rejected"
        );

        await insertTestHotel(connection, 1);

        const error = await assertRejects(async () => {
            try {
                await insertTestHotel(connection, 1);
            } catch (error) {
                logActual(`Rejected - ${error.code}`);
                throw error;
            }

            logActual("Accepted");
        });

        assertEquals(error.code, "ER_DUP_ENTRY");
    });
});

// Test 22: NULL input generates an ID.
Deno.test("Hotel ID - Automatic generation (NULL)", async () => {
    await withTemporaryHotelTable(async (connection) => {

        logExpected(
            "NULL",
            "Accepted with an automatically generated positive ID."
        );

        const result = await insertTestHotel(connection, null);

        logActual(`Accepted - Generated ID: ${result.insertId}`);

        assert(Number.isInteger(result.insertId));
        assert(result.insertId > 0);
    });
});

// Test 23: Zero generates an ID.
Deno.test("Hotel ID - Automatic generation (0)", async () => {
    await withTemporaryHotelTable(async (connection) => {

        logExpected(
            0,
            "Accepted with an automatically generated positive ID."
        );

        const result = await insertTestHotel(connection, 0);

        logActual(`Accepted - Generated ID: ${result.insertId}`);

        assert(Number.isInteger(result.insertId));
        assert(result.insertId > 0);
    });
});

// Test 24: Positive ID
Deno.test("Hotel ID - Positive ID (1)", async () => {
    await assertHotelIdAccepted(1);
});

// Test 25: Negative ID
Deno.test("Hotel ID - Negative ID (-1)", async () => {
    await assertHotelIdAccepted(-1);
});

// Test 26: Automatic generation produces unique IDs.
Deno.test("Hotel ID - Unique generated IDs (NULL, NULL)", async () => {
    await withTemporaryHotelTable(async (connection) => {

        logExpected(
            "NULL, NULL",
            "Accepted with two unique, increasing positive IDs."
        );

        const first = await insertTestHotel(connection, null);
        const second = await insertTestHotel(connection, null);

        logActual(
            `Accepted - Generated IDs: ${first.insertId}, ${second.insertId}`
        );

        assert(first.insertId > 0);
        assert(second.insertId > first.insertId);
    });
});
