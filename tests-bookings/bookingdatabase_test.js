import {
    assert,
    assertEquals,
    assertRejects
} from "jsr:@std/assert";
import mysql from "mysql2/promise";

const DB_CONFIG = {
    host: Deno.env.get("DB_HOST"),
    user: Deno.env.get("DB_USER"),
    password: Deno.env.get("DB_PASSWORD"),
    database: Deno.env.get("DB_NAME")
};


let connection;
let columns = [];
let indexes = [];

const expectedColumns = [
  "booking_id",
  "customer_id",
  "room_id",
  "customer_name",
  "customer_email",
  "customer_phone",
  "check_in_date",
  "check_out_date",
  "price",
  "status",
  "booking_reference",
];

function sampleValue(column) {
  const name = column.Field;
  const type = String(column.Type).toLowerCase();

  const values = {
    customer_id: 1,
    room_id: 1,
    customer_name: "Test Customer",
    customer_email: "test@example.com",
    customer_phone: "+4512345678",
    check_in_date: "2030-01-10",
    check_out_date: "2030-01-12",
    price: 250.00,
    status: "pending",
    booking_reference: crypto.randomUUID(),
  };

  if (Object.hasOwn(values, name)) return values[name];
  if (type.includes("int")) return 1;
  if (/decimal|numeric|float|double/.test(type)) return 1;
  if (type.includes("datetime") || type.includes("timestamp")) {
    return "2030-01-10 12:00:00";
  }
  if (type.includes("date")) return "2030-01-10";
  if (type.includes("time")) return "12:00:00";
  if (type.includes("json")) return JSON.stringify({});
  if (/bool|bit/.test(type)) return 1;

  return "Test value";
}

function quoteId(value) {
  return `\`${String(value).replaceAll("`", "``")}\``;
}

async function insertBooking(overrides = {}) {
  const names = [];
  const values = [];

  for (const column of columns) {
    const name = column.Field;
    const autoIncrement = String(column.Extra)
      .toLowerCase()
      .includes("auto_increment");

    if (
      name === "booking_id" &&
      autoIncrement &&
      !Object.hasOwn(overrides, name)
    ) {
      continue;
    }

    if (Object.hasOwn(overrides, name)) {
      names.push(quoteId(name));
      values.push(overrides[name]);
    } else if (
      column.Null === "YES" &&
      column.Default !== null &&
      !expectedColumns.includes(name)
    ) {
      continue;
    } else if (
      column.Default !== null &&
      !expectedColumns.includes(name)
    ) {
      continue;
    } else {
      names.push(quoteId(name));
      values.push(sampleValue(column));
    }
  }

  const sql = `
    INSERT INTO booking_test (${names.join(", ")})
    VALUES (${values.map(() => "?").join(", ")})
  `;

  const [result] = await connection.execute(sql, values);
  return result;
}

Deno.test("Bookings table tests", async (t) => {
  connection = await mysql.createConnection(DB_CONFIG);

  try {
    const [schema] = await connection.query("SHOW COLUMNS FROM bookings");
    columns = schema;

    const [indexRows] = await connection.query("SHOW INDEX FROM bookings");
    indexes = indexRows;

    await t.step("bookings table contains all expected attributes", () => {
      const actual = new Set(columns.map((column) => column.Field));

      for (const name of expectedColumns) {
        assert(actual.has(name), `Missing column: ${name}`);
      }
    });

    await t.step("booking attributes have database types", () => {
      for (const name of expectedColumns) {
        const column = columns.find((item) => item.Field === name);
        assert(column && column.Type, `${name} must have a database type`);
      }
    });

    await connection.query(
      "DROP TEMPORARY TABLE IF EXISTS booking_test",
    );

    await connection.query(
      "CREATE TEMPORARY TABLE booking_test LIKE bookings",
    );

    await t.step("a booking with typical values can be inserted", async () => {
      const result = await insertBooking();
      assertEquals(result.affectedRows, 1);
    });

    await t.step("booking_id auto-increments when configured", async () => {
      const idColumn = columns.find(
        (column) => column.Field === "booking_id",
      );

      if (
        String(idColumn.Extra).toLowerCase().includes("auto_increment")
      ) {
        const result = await insertBooking({
          customer_email: "second@example.com",
          booking_reference: crypto.randomUUID(),
        });

        assert(result.insertId > 0);
      }
    });

    await t.step("required columns reject NULL values", async () => {
      const required = columns.filter(
        (column) =>
          column.Null === "NO" &&
          column.Default === null &&
          !String(column.Extra).toLowerCase().includes("auto_increment"),
      );

      for (const column of required) {
        await assertRejects(
          () => insertBooking({ [column.Field]: null }),
          Error,
          undefined,
          `${column.Field} should reject NULL`,
        );
      }
    });

    await t.step("unique indexes reject duplicate values", async () => {
      const uniqueColumns = indexes.filter(
        (index) => index.Non_unique === 0,
      );

      for (const index of uniqueColumns) {
        const name = index.Column_name;

        if (name === "booking_id") continue;

        const value =
          name === "booking_reference"
            ? crypto.randomUUID()
            : sampleValue(columns.find((c) => c.Field === name));

        await insertBooking({ [name]: value });

        await assertRejects(
          () =>
            insertBooking({
              [name]: value,
              customer_email: "duplicate@example.com",
            }),
          Error,
        );
      }
    });

    await t.step("pending is accepted as the initial booking status", async () => {
      const result = await insertBooking({
        customer_email: "pending@example.com",
        booking_reference: crypto.randomUUID(),
        status: "pending",
      });

      assertEquals(result.affectedRows, 1);
    });
  } finally {
    await connection
      .query("DROP TEMPORARY TABLE IF EXISTS booking_test")
      .catch(() => {});

    await connection.end();
  }
});