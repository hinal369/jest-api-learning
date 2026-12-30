const { getUser } = require("../../src/services/user.service");
const AppError = require("../../src/utils/AppError");

describe("User service", () => {
  test("Should reject with AppError containing message and statusCode", async () => {
    const promise = getUser(1);

    await expect(promise).rejects.toThrow("User not found");
    await expect(promise).rejects.toBeInstanceOf(AppError);
    await expect(promise).rejects.toMatchObject({
      statusCode: 404
    });
  })
})