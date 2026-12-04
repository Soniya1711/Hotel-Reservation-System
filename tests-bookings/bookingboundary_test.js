import mysql from "mysql2/promise";

const DB_CONFIG = {
  host: Deno.env.get("DB_HOST") || "localhost",
  user: Deno.env.get("DB_USER") || "root",
  password: Deno.env.get("DB_PASSWORD") || "",
  database: Deno.env.get("DB_NAME") || "hotels_management",
};

// A valid booking used as the default for every test.
const defaultBooking = {
  booking_id: null,
  hotel_id: 1,
  customer_name: "Test Customer",
  customer_email: "test@example.com",
  check_in_date: "2027-01-15",
  check_out_date: "2027-01-17",
  number_of_guests: 2,
  booking_status: "pending",
  total_price: "200.00",
};

const columns = Object.keys(defaultBooking);

// Maps the displayed test attribute to its database column.
const attributeColumns = {
  "Booking ID": "booking_id",
  "Hotel ID": "hotel_id",
  "Customer Name": "customer_name",
  "Customer Email": "customer_email",
  "Check In Date": "check_in_date",
  "Check Out Date": "check_out_date",
  "Number of Guests": "number_of_guests",
  "Booking Status": "booking_status",
  "Total Price": "total_price",
};

// Inserts one test booking into a temporary table.
// Foreign keys are deliberately excluded.
async function runInsertTest(attribute, value, extra = {}) {
  let connection;

  try {
    connection = await mysql.createConnection(DB_CONFIG);

    // Enable strict SQL mode.
    await connection.query(
  "SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION'"
);

    // Create a temporary table matching the bookings schema.
    // No foreign key is included.
    await connection.query(`
      CREATE TEMPORARY TABLE booking_test (
        booking_id INT NOT NULL AUTO_INCREMENT,
        hotel_id INT NOT NULL,
        customer_name VARCHAR(100) NOT NULL,
        customer_email VARCHAR(150) NOT NULL,
        check_in_date DATE NOT NULL,
        check_out_date DATE NOT NULL,
        number_of_guests INT NOT NULL,
        booking_status ENUM(
          'pending',
          'confirmed',
          'cancelled',
          'completed'
        ) DEFAULT 'pending',
        total_price DECIMAL(10,2) NOT NULL,
        PRIMARY KEY (booking_id),
        CHECK (check_out_date > check_in_date),
        CHECK (number_of_guests > 0),
        CHECK (total_price >= 0)
      ) ENGINE=InnoDB
    `);

    const column = attributeColumns[attribute];

    if (!column) {
      throw new Error(`Unknown test attribute: ${attribute}`);
    }

    // Create valid booking data, apply additional values,
    // then insert the value being tested.
    const testData = {
      ...defaultBooking,
      ...extra,
      [column]: value,
    };

    // Prepare values in the same order as the database columns.
    const values = columns.map((col) => {
      if (!(col in testData) || testData[col] === undefined) {
        throw new Error(`Missing test value for column: ${col}`);
      }

      return testData[col];
    });

    await connection.execute(
      `INSERT INTO booking_test (${columns.join(", ")})
       VALUES (${columns.map(() => "?").join(", ")})`,
      values,
    );

    return "Accepted";

  } catch (error) {
    console.log("SQL ERROR:", error.code);
    console.log("ERROR MESSAGE:", error.sqlMessage || error.message);

    return "Rejected";

  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Creates and runs the individual test cases.
function addTests(attribute, cases) {
  for (const testCase of cases) {
    const { category, value, expected, extra = {} } = testCase;

    Deno.test(
      `${attribute} - ${category}`,
      async () => {
        const start = performance.now();

        const actual = await runInsertTest(
          attribute,
          value,
          extra,
        );

        const duration = Math.round(
          (performance.now() - start) * 1000,
        );

        console.log(
          `${attribute} - ${category} | ` +
            `Expected: ${expected} | ` +
            `Actual: ${actual} | ` +
            `${actual === expected ? "PASS" : "FAIL"} ` +
            `(${duration}µs)`,
        );

        if (actual !== expected) {
          throw new Error(
            `Expected ${expected}, but got ${actual}`,
          );
        }
      },
    );
  }
}

// --------------------------------------------------
// 1. BOOKING_ID
// INT, AUTO_INCREMENT, PRIMARY KEY
// --------------------------------------------------

addTests("Booking ID", [
  {
    category: "Extreme Min (-2147483648)",
    value: -2147483648,
    expected: "Accepted",
  },
  {
    category: "Min -1 (-2147483649)",
    value: -2147483649,
    expected: "Rejected",
  },
  {
    category: "Min (Boundary) (-2147483648)",
    value: -2147483648,
    expected: "Accepted",
  },
  {
    category: "Min +1 (-2147483647)",
    value: -2147483647,
    expected: "Accepted",
  },
  {
    category: "Max -1 (2147483646)",
    value: 2147483646,
    expected: "Accepted",
  },
  {
    category: "Max (Boundary) (2147483647)",
    value: 2147483647,
    expected: "Accepted",
  },
  {
    category: "Max +1 (2147483648)",
    value: 2147483648,
    expected: "Rejected",
  },
  {
    category: "Mid (1000)",
    value: 1000,
    expected: "Accepted",
  },
  {
    category: "Extreme Max (9999999999)",
    value: 9999999999,
    expected: "Rejected",
  },
  {
    category: "Invalid data type (text)",
    value: "invalid",
    expected: "Rejected",
  },
]);

// --------------------------------------------------
// 2. HOTEL_ID
// INT, NOT NULL
// Foreign key relationship is ignored.
// --------------------------------------------------

addTests("Hotel ID", [
  {
    category: "Extreme Min (-2147483648)",
    value: -2147483648,
    expected: "Accepted",
  },
  {
    category: "Min -1 (-2147483649)",
    value: -2147483649,
    expected: "Rejected",
  },
  {
    category: "Min (Boundary) (-2147483648)",
    value: -2147483648,
    expected: "Accepted",
  },
  {
    category: "Min +1 (-2147483647)",
    value: -2147483647,
    expected: "Accepted",
  },
  {
    category: "Max -1 (2147483646)",
    value: 2147483646,
    expected: "Accepted",
  },
  {
    category: "Max (Boundary) (2147483647)",
    value: 2147483647,
    expected: "Accepted",
  },
  {
    category: "Max +1 (2147483648)",
    value: 2147483648,
    expected: "Rejected",
  },
  {
    category: "Mid (1000)",
    value: 1000,
    expected: "Accepted",
  },
  {
    category: "Extreme Max (9999999999)",
    value: 9999999999,
    expected: "Rejected",
  },
  {
    category: "Invalid data type (text)",
    value: "invalid",
    expected: "Rejected",
  },
]);

// --------------------------------------------------
// 3. CUSTOMER_NAME
// VARCHAR(100), NOT NULL
// --------------------------------------------------

addTests("Customer Name", [
  {
    category: "Extreme Min (empty)",
    value: "",
    expected: "Accepted",
  },
  {
    category: "Min -1 (NULL)",
    value: null,
    expected: "Rejected",
  },
  {
    category: "Min (Boundary) (0 characters)",
    value: "",
    expected: "Accepted",
  },
  {
    category: "Min +1 (1 character)",
    value: "A",
    expected: "Accepted",
  },
  {
    category: "Max -1 (99 characters)",
    value: "A".repeat(99),
    expected: "Accepted",
  },
  {
    category: "Max (Boundary) (100 characters)",
    value: "A".repeat(100),
    expected: "Accepted",
  },
  {
    category: "Max +1 (101 characters)",
    value: "A".repeat(101),
    expected: "Rejected",
  },
  {
    category: "Mid (50 characters)",
    value: "A".repeat(50),
    expected: "Accepted",
  },
  {
    category: "Extreme Max (1000 characters)",
    value: "A".repeat(1000),
    expected: "Rejected",
  },
  {
    category: "Invalid data type (number)",
    value: 12345,
    expected: "Accepted",
  },
]);

// --------------------------------------------------
// 4. CUSTOMER_EMAIL
// VARCHAR(150), NOT NULL
// --------------------------------------------------

addTests("Customer Email", [
  {
    category: "Extreme Min (empty)",
    value: "",
    expected: "Accepted",
  },
  {
    category: "Min -1 (NULL)",
    value: null,
    expected: "Rejected",
  },
  {
    category: "Min (Boundary) (0 characters)",
    value: "",
    expected: "Accepted",
  },
  {
    category: "Min +1 (1 character)",
    value: "A",
    expected: "Accepted",
  },
  {
    category: "Max -1 (149 characters)",
    value: "a".repeat(149),
    expected: "Accepted",
  },
  {
    category: "Max (Boundary) (150 characters)",
    value: "a".repeat(150),
    expected: "Accepted",
  },
  {
    category: "Max +1 (151 characters)",
    value: "a".repeat(151),
    expected: "Rejected",
  },
  {
    category: "Mid (75 characters)",
    value: "a".repeat(75),
    expected: "Accepted",
  },
  {
    category: "Extreme Max (1000 characters)",
    value: "a".repeat(1000),
    expected: "Rejected",
  },
  {
    category: "Invalid data type (number)",
    value: 12345,
    expected: "Accepted",
  },
]);

// --------------------------------------------------
// 5. CHECK_IN_DATE
// DATE, NOT NULL
// Check-out must be later than check-in.
// --------------------------------------------------

addTests("Check In Date", [
  {
    category: "Extreme Min (1000-01-01)",
    value: "1000-01-01",
    expected: "Accepted",
    extra: { check_out_date: "1000-01-02" },
  },
 {
  name: "Min -1 (0999-12-31)",
  value: "0999-12-31",
  expected: "Accepted",
  extra: { check_out_date: "1000-01-01" }
},
  {
    category: "Min (Boundary) (1000-01-01)",
    value: "1000-01-01",
    expected: "Accepted",
    extra: { check_out_date: "1000-01-02" },
  },
  {
    category: "Min +1 (1000-01-02)",
    value: "1000-01-02",
    expected: "Accepted",
    extra: { check_out_date: "1000-01-03" },
  },
  {
    category: "Max -1 (9999-12-30)",
    value: "9999-12-30",
    expected: "Accepted",
    extra: { check_out_date: "9999-12-31" },
  },
  {
    category: "Max (Boundary) (9999-12-31)",
    value: "9999-12-31",
    expected: "Rejected",
  },
  {
    category: "Max +1 (10000-01-01)",
    value: "10000-01-01",
    expected: "Rejected",
  },
  {
    category: "Mid (2027-01-15)",
    value: "2027-01-15",
    expected: "Accepted",
  },
  {
    category: "Extreme Max (9999-12-31)",
    value: "9999-12-31",
    expected: "Rejected",
  },
  {
    category: "Invalid data type (text)",
    value: "not-a-date",
    expected: "Rejected",
  },
]);

// --------------------------------------------------
// 6. CHECK_OUT_DATE
// DATE, NOT NULL
// Check-out must be later than check-in.
// --------------------------------------------------

addTests("Check Out Date", [
  {
    category: "Extreme Min (1000-01-01)",
    value: "1000-01-01",
    expected: "Rejected",
  },
  {
    category: "Min -1 (0999-12-31)",
    value: "0999-12-31",
    expected: "Rejected",
  },
  {
    category: "Min (Boundary) (1000-01-01)",
    value: "1000-01-01",
    expected: "Rejected",
  },
  {
    category: "Min +1 (1000-01-02)",
    value: "1000-01-02",
    expected: "Accepted",
    extra: { check_in_date: "1000-01-01" },
  },
  {
    category: "Max -1 (9999-12-30)",
    value: "9999-12-30",
    expected: "Accepted",
    extra: { check_in_date: "9999-12-29" },
  },
  {
    category: "Max (Boundary) (9999-12-31)",
    value: "9999-12-31",
    expected: "Accepted",
    extra: { check_in_date: "9999-12-30" },
  },
  {
    category: "Max +1 (10000-01-01)",
    value: "10000-01-01",
    expected: "Rejected",
  },
  {
    category: "Mid (2027-01-17)",
    value: "2027-01-17",
    expected: "Accepted",
  },
  {
    category: "Extreme Max (9999-12-31)",
    value: "9999-12-31",
    expected: "Accepted",
    extra: { check_in_date: "9999-12-30" },
  },
  {
    category: "Invalid data type (text)",
    value: "not-a-date",
    expected: "Rejected",
  },
]);

// --------------------------------------------------
// 7. NUMBER_OF_GUESTS
// INT, NOT NULL, CHECK (number_of_guests > 0)
// --------------------------------------------------

addTests("Number of Guests", [
  {
    category: "Extreme Min (-2147483648)",
    value: -2147483648,
    expected: "Rejected",
  },
  {
    category: "Min -1 (0)",
    value: 0,
    expected: "Rejected",
  },
  {
    category: "Min (Boundary) (1)",
    value: 1,
    expected: "Accepted",
  },
  {
    category: "Min +1 (2)",
    value: 2,
    expected: "Accepted",
  },
  {
    category: "Max -1 (2147483646)",
    value: 2147483646,
    expected: "Accepted",
  },
  {
    category: "Max (Boundary) (2147483647)",
    value: 2147483647,
    expected: "Accepted",
  },
  {
    category: "Max +1 (2147483648)",
    value: 2147483648,
    expected: "Rejected",
  },
  {
    category: "Mid (100)",
    value: 100,
    expected: "Accepted",
  },
  {
    category: "Extreme Max (9999999999)",
    value: 9999999999,
    expected: "Rejected",
  },
  {
    category: "Invalid data type (text)",
    value: "two",
    expected: "Rejected",
  },
]);

// --------------------------------------------------
// 8. BOOKING_STATUS
// ENUM: pending, confirmed, cancelled, completed
// --------------------------------------------------

addTests("Booking Status", [
  {
    category: "Extreme Min (empty)",
    value: "",
    expected: "Rejected",
  },
  {
    category: "Min -1 (invalid status)",
    value: "invalid",
    expected: "Rejected",
  },
  {
    category: "Min (Boundary) (pending)",
    value: "pending",
    expected: "Accepted",
  },
  {
    category: "Min +1 (confirmed)",
    value: "confirmed",
    expected: "Accepted",
  },
  {
    category: "Max -1 (cancelled)",
    value: "cancelled",
    expected: "Accepted",
  },
  {
    category: "Max (Boundary) (completed)",
    value: "completed",
    expected: "Accepted",
  },
  {
    category: "Max +1 (invalid status)",
    value: "completed-extra",
    expected: "Rejected",
  },
  {
    category: "Mid (confirmed)",
    value: "confirmed",
    expected: "Accepted",
  },
  {
    category: "Extreme Max (very long status)",
    value: "A".repeat(1000),
    expected: "Rejected",
  },
  {
    category: "Invalid data type (number)",
    value: 999,
    expected: "Rejected",
  },
]);

// --------------------------------------------------
// 9. TOTAL_PRICE
// DECIMAL(10,2), NOT NULL, CHECK (total_price >= 0)
// --------------------------------------------------

addTests("Total Price", [
  {
    category: "Extreme Min (-99999999.99)",
    value: -99999999.99,
    expected: "Rejected",
  },
  {
    category: "Min -1 (-0.01)",
    value: -0.01,
    expected: "Rejected",
  },
  {
    category: "Min (Boundary) (0.00)",
    value: 0.00,
    expected: "Accepted",
  },
  {
    category: "Min +1 (0.01)",
    value: 0.01,
    expected: "Accepted",
  },
  {
    category: "Max -1 (99999999.98)",
    value: 99999999.98,
    expected: "Accepted",
  },
  {
    category: "Max (Boundary) (99999999.99)",
    value: 99999999.99,
    expected: "Accepted",
  },
  {
    category: "Max +1 (100000000.00)",
    value: 100000000.00,
    expected: "Rejected",
  },
  {
    category: "Mid (50000.00)",
    value: 50000.00,
    expected: "Accepted",
  },
  {
    category: "Extreme Max (9999999999.99)",
    value: 9999999999.99,
    expected: "Rejected",
  },
  {
    category: "Invalid data type (text)",
    value: "not-a-price",
    expected: "Rejected",
  },
]);
