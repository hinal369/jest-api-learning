const request = require("supertest");
const app = require("../../src/app");

describe("User error", () => {
  test("Should return 404 when user doesn't exist", async () => {
    const response = await request(app).get("/users/3");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      message: "User not found",
      success: false,
    });
  })
})