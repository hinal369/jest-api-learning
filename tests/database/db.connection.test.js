const pool = require("../../src/config/db");

describe("Database connection", () => {
  afterAll(async () => {
    await pool.end();
  });

  test("Should connect to PostgreSQL successfully", async () => {
    const result = await pool.query("SELECT NOW()");

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toHaveProperty("now");
  });
});