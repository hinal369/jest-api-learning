const request = require("supertest");
const { app, resetUsers } = require("./app");

describe("Get /users", () => {
  beforeEach(() => {
    resetUsers();
  });

  // Get users
  test("Should return users successfully", async () => {
    const response = await request(app).get("/users");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0].name).toBe("John");
  });

  test("Should verify that initial only Two users existing", async () => {
    const response = await request(app).get("/users");

    expect(response.body).toEqual([
      {
        id: 1,
        name: "John",
        email: "john@gmail.com",
      },
      {
        id: 2,
        name: "David",
        email: "david@gmail.com",
      },
    ]);
  });

  // Get user by id
  test("Should return user with the given id", async () => {
    const response = await request(app).get("/users/1");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: 1,
      name: "John",
      email: "john@gmail.com",
    });
  });

  test("Should return error message for non-existing user", async () => {
    const response = await request(app).get("/users/3");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: "User not found" });
  });

  // Create User
  test("Should create a user successfully", async () => {
    const response = await request(app).post("/users").send({ name: "Rahul" });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("User has been successfully created");

    const getUsers = await request(app).get("/users");

    expect(getUsers.body).toHaveLength(3);
  });

  test("Should return 400 when name is missing", async () => {
    const response = await request(app).post("/users").send({});

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Name must be a non-empty string");
  });

  test("Should create a user successfully with given name", async () => {
    const response = await request(app).post("/users").send({ name: "Rahul" });

    expect(response.body.user.name).toBe("Rahul");
  });

  test("Should return 400 when the name contains only spaces.", async () => {
    const response = await request(app).post("/users").send({ name: "  " });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Name must be a non-empty string");
  });

  test("Should trim whitespace and successfully create a user when the name is ' Rahul '", async () => {
    const response = await request(app)
      .post("/users")
      .send({ name: "  Rahul  " });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("User has been successfully created");
    expect(response.body.user).toEqual({
      id: 3,
      name: "Rahul",
    });
  });

  test("Should return 400 when name is a number", async () => {
    const response = await request(app).post("/users").send({ name: 12345 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Name must be a non-empty string");
  });

  test("Should return 400 when name is a boolean", async () => {
    const response = await request(app).post("/users").send({ name: true });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Name must be a non-empty string");
  });

  test("Should return 400 when name is a object", async () => {
    const response = await request(app)
      .post("/users")
      .send({ name: { firstName: "Rahul" } });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Name must be a non-empty string");
  });

  test("Should return 400 when the name has only 2 characters", async () => {
    const response = await request(app).post("/users").send({ name: "Al" });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Name length must be minimum 3 or maximum 20 characters",
    );
  });

  test("Should return 201 when the name has exactly 3 characters", async () => {
    const response = await request(app).post("/users").send({ name: "Ala" });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("User has been successfully created");
    expect(response.body.user).toEqual({
      id: 3,
      name: "Ala",
    });
  });

  test("Should return 400 when the name has 21 characters", async () => {
    const response = await request(app)
      .post("/users")
      .send({ name: "Alasdefrwscvhfrfdredvs" });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Name length must be minimum 3 or maximum 20 characters",
    );
  });

  // Create User - Duplicate User
  test("Should return 409 Conflict when creating a user with an existing name", async () => {
    const name = "john";
    const response = await request(app).post("/users").send({ name });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe(
      `User already created with an existing name "${name}"`,
    );
  });

  // Update User
  test("Should update an existing user's name successfully", async () => {
    const response = await request(app).put("/users/1").send({ name: "Hinal" });

    expect(response.status).toBe(200);
    expect(response.body.user.name).toBe("Hinal");
    expect(response.body.message).toBe("User successfully updated");
  });

  test("Should return 404 when updating a non-existing user", async () => {
    const response = await request(app).put("/users/5").send({ name: "Hinal" });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("User not Found");
  });

  // Delete user
  test("Should delete an existing user successfully", async () => {
    const response = await request(app).delete("/users/1");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User deleted successfully");

    const usersResponse = await request(app).get("/users");

    expect(usersResponse.body).toHaveLength(1);
    expect(usersResponse.body.find((user) => user.id === 1)).toBeUndefined();
  });

  test("Should return 404 when deleting a non-existing user", async () => {
    const response = await request(app).delete("/users/10");

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("User not Found");
  });

  // Patch Endpoint
  test("Should return 404 if the user doesn't exist", async () => {
    const response = await request(app)
      .patch("/users/4")
      .send({ name: "David" });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("User not Found");
  });

  test("Should return updated user successfully", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ email: "newmail@gmail.com" });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User successfully updated");
    expect(response.body.user.email).toBe("newmail@gmail.com");
    expect(response.body.user.name).toBe("John");
  });

  test("Should update multiple field", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ name: "Pruthvi", email: "pruthvi@gmail.com" });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User successfully updated");
    expect(response.body.user.email).toBe("pruthvi@gmail.com");
    expect(response.body.user.name).toBe("Pruthvi");
  });

  test("Should return 400 if the request body is empty", async () => {
    const response = await request(app).patch("/users/1").send({});

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "At least one field is required for update",
    );
  });

  test("Should return 400 when PATCH receives a number as the name", async () => {
    const response = await request(app).patch("/users/1").send({ name: 12345 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Name must be a non-empty string");
  });

  test("Should return 400 when PATCH receives a empty string as the email", async () => {
    const response = await request(app).patch("/users/1").send({ email: "" });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Email must be a non-empty string");
  });

  test("Should return 400 when PATCH receives field except email and name", async () => {
    const response = await request(app)
      .patch("/users/1")
      .send({ email: "new@gmail.com", age: 25, id: 2 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Only name and email fields are allowed",
    );
    expect(response.body.invalidFields).toEqual(["age", "id"]);

    const getUsersResponse = await request(app).get("/users/1");

    expect(getUsersResponse.status).toBe(200);
    expect(getUsersResponse.body.id).toBe(1);
    expect(getUsersResponse.body.email).toBe("john@gmail.com");
  });

  test("Should return 409 when email already exists", async () => {
    const response = await request(app).patch("/users/1").send({ email: "david@gmail.com" });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Email already exists");

    const getUserResponse = await request(app).get("/users/1");
    expect(getUserResponse.status).toBe(200);
    expect(getUserResponse.body.email).toBe("john@gmail.com");
  });

  test("Should return 409 and not partially update the user when email already exists", async () => {
    const response = await request(app).patch("/users/1").send({ email: "david@gmail.com", name: "Pruthvi" });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Email already exists");

    const getUserResponse = await request(app).get("/users/1");
    expect(getUserResponse.status).toBe(200);
    expect(getUserResponse.body.email).toBe("john@gmail.com");
    expect(getUserResponse.body.name).toBe("John");
  });

  test("Should return updated user successfully", async () => {
    const response = await request(app).patch("/users/1").send({ email: "john@gmail.com" });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe("john@gmail.com");
    expect(response.body.user.name).toBe("John");
    expect(response.body.message).toBe("User successfully updated");
  })
});
