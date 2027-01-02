const pool = require("../../../src/config/db");
const {
  findAll,
  findById,
  findByName,
  create,
  update,
  findByEmail,
  updatePartial,
  deleteById,
} = require("../../../src/repositories/user.repository");

describe("User Repository", () => {
  let testUser;
  let testUser2;
  const testEmail = `test-user-${Date.now()}@example.com`;

  beforeAll(async () => {
    const result = await pool.query(
      `INSERT INTO users (name, email, age)
     VALUES ($1, $2, $3)
     RETURNING *`,
      ["Test User", testEmail, 28],
    );

    testUser = result.rows[0];
  });

  beforeEach(async () => {
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [
      testUser.id,
    ]);

    testUser = result.rows[0];
  });

  afterAll(async () => {
    try {
      if (testUser) {
        await pool.query("DELETE FROM users WHERE id = $1", [testUser.id]);
      }

      if (testUser2) {
        await pool.query("DELETE FROM users WHERE id = $1", [testUser2.id]);
      }
    } finally {
      await pool.end();
    }
  });

  // findAll()
  test("Should return all users successfully", async () => {
    const result = await findAll();

    expect(Array.isArray(result)).toBe(true);

    if (result.length > 0) {
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("email");
      expect(result[0]).toHaveProperty("age");
      expect(result[0]).toHaveProperty("created_at");
    }
  });

  // findById()
  test("Should return a user successfully when the ID exists", async () => {
    const result = await findById(testUser.id);

    expect(result).toEqual({
      id: testUser.id,
      name: testUser.name,
      email: testUser.email,
      age: testUser.age,
      created_at: expect.any(Date),
    });
  });

  test("Should return null when the ID doesn't exist", async () => {
    const result = await findById(-1);

    expect(result).toBeNull();
  });

  // findByName()
  test("Should return a user successfully when the name exists", async () => {
    const result = await findByName("tEsT uSeR");

    expect(result).toEqual({
      id: testUser.id,
      name: testUser.name,
      age: testUser.age,
      email: testUser.email,
      created_at: expect.any(Date),
    });
  });

  test("Should return a user successfully when the name has different letter casing", async () => {
    const result = await findByName("tESt User");

    expect(result).toEqual({
      id: testUser.id,
      name: testUser.name,
      age: testUser.age,
      email: testUser.email,
      created_at: expect.any(Date),
    });
  });

  test("Should return null when the name doesn't exist", async () => {
    const result = await findByName("Rahul");

    expect(result).toBeNull();
  });

  // findByEmail()
  test("Should verify user email doesn't match with another user id", async () => {
    const result = await findByEmail(-1, testUser.email);

    expect(result).toEqual({
      id: testUser.id,
      name: testUser.name,
      age: testUser.age,
      email: testUser.email,
      created_at: expect.any(Date),
    });
  });

  test("Should return null when the email doesn't exist", async () => {
    const result = await findByEmail(
      testUser.id,
      `missing-${Date.now()}@example.com`,
    );

    expect(result).toBeNull();
  });

  test("Should return null when the email exist with same user id", async () => {
    const result = await findByEmail(testUser.id, testUser.email);

    expect(result).toBeNull();
  });

  // create()
  test("Should create a new user successfully", async () => {
    const testEmail1 = `test-user-${Date.now()}@example.com`;
    const userData = {
      name: "Created Test User",
      email: testEmail1,
      age: 28,
    };

    const result = await create(userData);

    testUser2 = result;
    expect(result.id).toEqual(expect.any(Number));
    expect(result).toEqual({
      id: testUser2.id,
      name: "Created Test User",
      email: testEmail1,
      age: 28,
      created_at: expect.any(Date),
    });
  });

  test("Should throw error when creating a user with an existing email", async () => {
    const userData = {
      name: "Duplicate Test User",
      email: testEmail,
      age: 20,
    };

    const promise = create(userData);

    await expect(promise).rejects.toMatchObject({
      code: "23505",
      constraint: "users_email_key",
    });
  });

  // update()
  test("Should successfully updating an existing user", async () => {
    const updateData = {
      name: "Test User 2",
      email: `updated-${Date.now()}@example.com`,
      age: 30,
    };

    const result = await update(testUser.id, updateData);

    expect(result).toEqual({
      id: testUser.id,
      name: updateData.name,
      email: updateData.email,
      age: updateData.age,
      created_at: expect.any(Date),
    });
  });

  test("Should return null when user doesn't exists", async () => {
    const updateData = {
      name: "Test User 2",
      email: `missing-${Date.now()}@example.com`,
      age: 30,
    };

    const result = await update(-1, updateData);

    expect(result).toBeNull();
  });

  // updatePartial()
  test("Should successfully update only the user's name", async () => {
    const result = await updatePartial(testUser.id, {
      name: "Partially Updated User",
    });

    expect(result).toEqual({
      id: testUser.id,
      name: "Partially Updated User",
      email: testUser.email,
      age: testUser.age,
      created_at: expect.any(Date),
    });
  });

  test("Should successfully update only the user's email", async () => {
    const updatedEmail = `updated-${Date.now()}@example.com`;

    const result = await updatePartial(testUser.id, { email: updatedEmail });

    expect(result).toEqual({
      id: testUser.id,
      name: testUser.name,
      email: updatedEmail,
      age: testUser.age,
      created_at: expect.any(Date),
    });
  });

  test("Should successfully update multiple fields together", async () => {
    const userData = {
      name: "Partially Update User",
      email: `multiupdate-${Date.now()}@example.com`,
      age: 35,
    };

    const result = await updatePartial(testUser.id, userData);

    expect(result).toEqual({
      id: testUser.id,
      name: userData.name,
      email: userData.email,
      age: userData.age,
      created_at: expect.any(Date),
    });
  });

  test("Should return null when the user ID doesn't exist", async () => {
    const result = await updatePartial(-1, { name: "Partially Update User" });

    expect(result).toBeNull();
  });

  test("Should throw error when no fields are provided", async () => {
    await expect(updatePartial(testUser.id, {})).rejects.toThrow(
      "No fields provided for update",
    );
  });

  // deleteById()
  test("Should successfully delete user", async () => {
    const createdUser = await create({
      name: "Created user",
      email: `delete-${Date.now()}@example.com`,
      age: 23,
    });

    const result = await deleteById(createdUser.id);

    expect(result).toBe(true);

    const deletedUser = await findById(createdUser.id);

    expect(deletedUser).toBeNull();
  });

  test("Should return false when user doesn't exists", async () => {
    const result = await deleteById(-1);

    expect(result).toBe(false);
  });

  test("Should only deleted requested user", async () => {
    const user1 = await create({
      name: "Created user1",
      email: `delete-${Date.now()}@example.com`,
      age: 23,
    });

    const user2 = await create({
      name: "Created user2",
      email: `created-${Date.now()}@example.com`,
      age: 25,
    });

    const result = await deleteById(user1.id);

    expect(result).toBe(true);

    const deletedUser = await findById(user1.id);

    expect(deletedUser).toBeNull();

    const secondUser = await findById(user2.id);

    expect(secondUser).toEqual({
      id: user2.id,
      name: user2.name,
      email: user2.email,
      age: user2.age,
      created_at: expect.any(Date)
    });
  });
});
