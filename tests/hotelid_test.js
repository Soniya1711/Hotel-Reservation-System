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

// Test 1: Hotel ID is a primary key.
Deno.test("Hotel ID - Primary key constraint", async () => {
    const rows = await queryDatabase(
        "SHOW COLUMNS FROM hotels LIKE 'hotel_id'"
    );

    assertEquals(rows.length, 1);
    assertEquals(rows[0].Key, "PRI");
});

// Test 2: Hotel ID has an integer data type.
Deno.test("Hotel ID - Integer data type", async () => {
    const rows = await queryDatabase(
        "SHOW COLUMNS FROM hotels LIKE 'hotel_id'"
    );

    assertEquals(rows.length, 1);
    assert(/^int\b/i.test(rows[0].Type));
});

// Test 3: Hotel ID cannot store NULL.
Deno.test("Hotel ID - NOT NULL constraint", async () => {
    const rows = await queryDatabase(
        "SHOW COLUMNS FROM hotels LIKE 'hotel_id'"
    );

    assertEquals(rows.length, 1);
    assertEquals(rows[0].Null, "NO");
});

// Test 4: Hotel ID is configured for automatic generation.
Deno.test("Hotel ID - Auto increment", async () => {
    const rows = await queryDatabase(
        "SHOW COLUMNS FROM hotels LIKE 'hotel_id'"
    );

    assertEquals(rows.length, 1);
    assert(rows[0].Extra.includes("auto_increment"));
});

// Test 5: Existing hotel IDs are unique.
Deno.test("Hotel ID - Unique values", async () => {
    const rows = await queryDatabase(
        "SELECT hotel_id FROM hotels"
    );

    assert(rows.length > 0, "No hotel records available");

    const ids = rows.map(row => row.hotel_id);

    assertEquals(new Set(ids).size, ids.length);
});

// Test 6: Existing hotel IDs are integers.
Deno.test("Hotel ID - Valid integer values", async () => {
    const rows = await queryDatabase(
        "SELECT hotel_id FROM hotels"
    );

    assert(rows.length > 0, "No hotel records available");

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

        const [result] = await connection.execute(
            "SELECT * FROM hotels WHERE hotel_id = ?",
            [hotelId]
        );

        assertEquals(result.length, 1);
        assertEquals(result[0].hotel_id, hotelId);
    } finally {
        await connection.end();
    }
});

// Test 10: Retrieve a non-existing hotel ID.
Deno.test("Hotel ID - Non-existing hotel", async () => {
    const rows = await queryDatabase(
        "SELECT * FROM hotels WHERE hotel_id IS NULL"
    );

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
        await insertTestHotel(connection, hotelId);

        const [rows] = await connection.execute(
            "SELECT hotel_id FROM hotel_id_test WHERE hotel_id = ?",
            [hotelId]
        );

        assertEquals(rows.length, 1);
        assertEquals(rows[0].hotel_id, hotelId);
    });
}

// Verify that an invalid hotel ID is rejected.
async function assertHotelIdRejected(hotelId, expectedCode) {
    await withTemporaryHotelTable(async (connection) => {
        const error = await assertRejects(async () => {
            await insertTestHotel(connection, hotelId);
        });

        assertEquals(error.code, expectedCode);

        const [rows] = await connection.query(
            "SELECT COUNT(*) AS total FROM hotel_id_test"
        );

        assertEquals(Number(rows[0].total), 0);
    });
}

// Extreme Min
Deno.test("Hotel ID - Extreme Min (-9999999999)", async () => {
    await assertHotelIdRejected(
        -9999999999,
        "ER_WARN_DATA_OUT_OF_RANGE"
    );
});

// Min -1
Deno.test("Hotel ID - Min -1 (-2147483649)", async () => {
    await assertHotelIdRejected(
        -2147483649,
        "ER_WARN_DATA_OUT_OF_RANGE"
    );
});

// Min Boundary
Deno.test("Hotel ID - Min Boundary (-2147483648)", async () => {
    await assertHotelIdAccepted(-2147483648);
});

// Min +1
Deno.test("Hotel ID - Min +1 (-2147483647)", async () => {
    await assertHotelIdAccepted(-2147483647);
});

// Max -1
Deno.test("Hotel ID - Max -1 (2147483646)", async () => {
    await assertHotelIdAccepted(2147483646);
});

// Max Boundary
Deno.test("Hotel ID - Max Boundary (2147483647)", async () => {
    await assertHotelIdAccepted(2147483647);
});

// Max +1
Deno.test("Hotel ID - Max +1 (2147483648)", async () => {
    await assertHotelIdRejected(
        2147483648,
        "ER_WARN_DATA_OUT_OF_RANGE"
    );
});

// Mid
Deno.test("Hotel ID - Mid (1073741824)", async () => {
    await assertHotelIdAccepted(1073741824);
});

// Extreme Max
Deno.test("Hotel ID - Extreme Max (9999999999)", async () => {
    await assertHotelIdRejected(
        9999999999,
        "ER_WARN_DATA_OUT_OF_RANGE"
    );
});

// Invalid data type
Deno.test("Hotel ID - Invalid data type (abc)", async () => {
    await assertHotelIdRejected(
        "abc",
        "ER_TRUNCATED_WRONG_VALUE_FOR_FIELD"
    );
});

// Other test: Duplicate primary key
Deno.test("Hotel ID - Duplicate primary key (1)", async () => {
    await withTemporaryHotelTable(async (connection) => {
        await insertTestHotel(connection, 1);

        const error = await assertRejects(async () => {
            await insertTestHotel(connection, 1);
        });

        assertEquals(error.code, "ER_DUP_ENTRY");
    });
});

// Other test: NULL input generates an ID
Deno.test("Hotel ID - Automatic generation (NULL)", async () => {
    await withTemporaryHotelTable(async (connection) => {
        const result = await insertTestHotel(connection, null);

        assert(Number.isInteger(result.insertId));
        assert(result.insertId > 0);
    });
});

// Other test: Zero generates an ID
Deno.test("Hotel ID - Automatic generation (0)", async () => {
    await withTemporaryHotelTable(async (connection) => {
        const result = await insertTestHotel(connection, 0);

        assert(Number.isInteger(result.insertId));
        assert(result.insertId > 0);
    });
});

// Other test: Positive ID
Deno.test("Hotel ID - Positive ID (1)", async () => {
    await assertHotelIdAccepted(1);
});

// Other test: Negative ID
Deno.test("Hotel ID - Negative ID (-1)", async () => {
    await assertHotelIdAccepted(-1);
});

// Other test: Automatic generation produces unique IDs
Deno.test("Hotel ID - Unique generated IDs (NULL, NULL)", async () => {
    await withTemporaryHotelTable(async (connection) => {
        const first = await insertTestHotel(connection, null);
        const second = await insertTestHotel(connection, null);

        assert(first.insertId > 0);
        assert(second.insertId > first.insertId);
    });
});