const request = require("supertest");
const { resetUsers } = require("../../src/repositories/user.repository");
const app = require("../../src/app");

describe("/users", () => {
  beforeEach(() => {
    resetUsers();
  });

  // Get users
  test("Should return users successfully", async () => {
    const response = await request(app).get("/users");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Ok");
    expect(response.body.users).toHaveLength(2);
    expect(response.body.users).toEqual([
      { id: 1, name: "John", email: "john@gmail.com" },
      { id: 2, name: "David", email: "david@gmail.com" },
    ]);
  });

  // Get user by id
  test("Should return user with user id 1", async () => {
    const response = await request(app).get("/users/1");

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({
      id: 1,
      name: "John",
      email: "john@gmail.com",
    });
    expect(response.body.message).toBe("Ok");
  });

  test("Should return user with user id 2", async () => {
    const response = await request(app).get("/users/2");

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({
      id: 2,
      name: "David",
      email: "david@gmail.com",
    });
    expect(response.body.message).toBe("Ok");
  });

  test("Should return error message for non-existing user", async () => {
    const response = await request(app).get("/users/3");

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("User not found");
  });

  // Create User
  test("Should create a user successfully", async () => {
    const response = await request(app).post("/users").send({ name: "Alex" });

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: 3,
      name: "Alex",
    });
    expect(response.body.message).toBe("User has been successfully created");
  });

  test("Should create a user with trimmed name successfully", async () => {
    const response = await request(app)
      .post("/users")
      .send({ name: "  Alex  " });

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: 3,
      name: "Alex",
    });
    expect(response.body.message).toBe("User has been successfully created");
  });

  test("Should return 400 when name is empty string", async () => {
    const response = await request(app).post("/users").send({ name: "" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Name must be a non-empty string");
  });

  test("Should return 400 when name length contains less than 3 characters", async () => {
    const response = await request(app).post("/users").send({ name: "Al" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      "Name length must be minimum 3 or maximum 20 characters",
    );
  });

  test("Should return 400 when name contains more than 20 characters", async () => {
    const response = await request(app)
      .post("/users")
      .send({ name: "AlexanderChristophery" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      "Name length must be minimum 3 or maximum 20 characters",
    );
  });

  test("Should return 201 when name contains exactly 3 characters", async () => {
    const response = await request(app).post("/users").send({ name: "Ale" });

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: 3,
      name: "Ale",
    });
    expect(response.body.message).toBe("User has been successfully created");
  });

  test("Should return 201 when name contains exactly 20 characters", async () => {
    const response = await request(app)
      .post("/users")
      .send({ name: "AlexanderChristopher" });

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: 3,
      name: "AlexanderChristopher",
    });
    expect(response.body.message).toBe("User has been successfully created");
  });

  test("Should return 409 when name is duplicate", async () => {
    const name = "John";
    const response = await request(app).post("/users").send({ name });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe(
      `User already created with an existing name "${name}"`,
    );
  });

  // Update User - PUT Method
  test("Should update user successfully", async () => {
    const response = await request(app).put("/users/1").send({ name: "Alex" });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User successfully updated");
    expect(response.body.user).toEqual({
      id: 1,
      name: "Alex",
      email: "john@gmail.com",
    });
  });

  test("Should return 404 when user is not existing", async () => {
    const response = await request(app).put("/users/3").send({ name: "Alex" });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("User not found");
  });

  test("Should preserve existing field", async () => {
    const response = await request(app).put("/users/2").send({ name: "Alex" });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User successfully updated");
    expect(response.body.user).toEqual({
      id: 2,
      name: "Alex",
      email: "david@gmail.com",
    });
  });

  // Update User - PATCH Method
  test("Should update user successfully", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ name: "Alex" });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User successfully updated");
    expect(response.body.user).toEqual({
      id: 1,
      name: "Alex",
      email: "john@gmail.com",
    });
  });

  test("Should return 404 when user is not exists", async () => {
    const response = await request(app)
      .patch("/users/3")
      .send({ name: "Alex" });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("User not found");
  });

  test("Should return 400 when request body has empty", async () => {
    const response = await request(app).patch("/users/1").send({});

    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      "At least one field is required for update",
    );
  });

  test("Should reject invalid fields without modifing user data", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ name: "Alex", age: 25 });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Only name and email fields are allowed");
    expect(response.body.invalidFields).toEqual(["age"]);

    const getResponse = await request(app).get("/users/1");

    expect(getResponse.status).toBe(200);
    expect(getResponse.body.user).toEqual({
      id: 1,
      name: "John",
      email: "john@gmail.com",
    });
    expect(getResponse.body.message).toBe("Ok");
  });

  test("Should return 400 when name contains only spaces", async () => {
    const response = await request(app).patch("/users/1").send({ name: "" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Name must be a non-empty string");
  });

  test("Should return 400 when name contains number", async () => {
    const response = await request(app).patch("/users/1").send({ name: 123 });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Name must be a non-empty string");
  });

  test("Should return 400 when email contains only spaces", async () => {
    const response = await request(app).patch("/users/1").send({ email: "" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Email must be a non-empty string");
  });

  test("Should return 400 when email contains number", async () => {
    const response = await request(app).patch("/users/1").send({ email: 123 });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Email must be a non-empty string");
  });

  test("Should return 400 when email contains number", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ email: "david@gmail.com" });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Email already exists");
  });

  test("Should return 409 when update user with existing email", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ email: "david@gmail.com" });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Email already exists");
  });

  test("Should allow existing email for same user id", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ email: "john@gmail.com" });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User successfully updated");
    expect(response.body.user).toEqual({
      id: 1,
      name: "John",
      email: "john@gmail.com",
    });
  });

  test("Should allow existing email for same user id", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ name: "Alex", email: "" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Email must be a non-empty string");

    const getResponse = await request(app).get("/users/1");

    expect(getResponse.status).toBe(200);
    expect(getResponse.body.user).toEqual({
      id: 1,
      name: "John",
      email: "john@gmail.com",
    });
    expect(getResponse.body.message).toBe("Ok");
  });

  test("Should trim name white spaces and updated user successfully", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ name: "  Alex  " });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User successfully updated");
    expect(response.body.user).toEqual({
      id: 1,
      name: "Alex",
      email: "john@gmail.com",
    });
  });

  test("Should trim email white spaces and updated user successfully", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ email: "  alex@gmail.com  " });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User successfully updated");
    expect(response.body.user).toEqual({
      id: 1,
      name: "John",
      email: "alex@gmail.com",
    });
  });

  test("Should update both name and email successfully", async () => {
    const response = await request(app).patch("/users/1").send({
      name: "Alex",
      email: "alex@gmail.com",
    });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User successfully updated");
    expect(response.body.user).toEqual({
      id: 1,
      name: "Alex",
      email: "alex@gmail.com",
    });
  });

  test("Should not modifing user data when email already exists", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ name: "Alex", email: "david@gmail.com" });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Email already exists");

    const getResponse = await request(app).get("/users/1");

    expect(getResponse.status).toBe(200);
    expect(getResponse.body.user).toEqual({
      id: 1,
      name: "John",
      email: "john@gmail.com",
    });
    expect(getResponse.body.message).toBe("Ok");
  });

  // Delete User
  test("Should delete an existing user successfully", async () => {
    const response = await request(app).delete("/users/1");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User deleted successfully");

    const getResponse = await request(app).get("/users/1");

    expect(getResponse.status).toBe(404);
    expect(getResponse.body.message).toBe("User not found");
  });

  test("Should return 404 when deleting a non-existing user", async () => {
    const response = await request(app).delete("/users/3");

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("User not found");
  });

  test("Should verify deleting user doesn't accidently delete other user", async () => {
    const response = await request(app).delete("/users/1");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User deleted successfully");

    const getResponse = await request(app).get("/users");

    expect(getResponse.status).toBe(200);
    expect(getResponse.body.users).toHaveLength(1);
    expect(getResponse.body.users).toEqual([
      {
        id: 2,
        name: "David",
        email: "david@gmail.com",
      },
    ]);
  });

  test("Should delete an existing user successfully", async () => {
    const response = await request(app).delete("/users/1");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User deleted successfully");

    const againDeleteResponse = await request(app).delete("/users/1");

    expect(againDeleteResponse.status).toBe(404);
    expect(againDeleteResponse.body.error).toBe("User not found");
  });
});
