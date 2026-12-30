const AppError = require("../../src/utils/AppError")

describe("App Error", () => {
  test("Should create an AppError with the provided message and status code", () => {
    const message = "User not found";
    const statusCode = 404;

    const error = new AppError(message, statusCode);

    expect(error.statusCode).toBe(404);
    expect(error.message).toBe("User not found");
    expect(error.name).toBe("AppError");
    expect(error instanceof Error).toBe(true);
    expect(error instanceof AppError).toBe(true);
  });

  test("Should create an AppError with 403 status code", () => {
    const message = "Access denied";
    const statusCode = 403;

    const error = new AppError(message, statusCode);

    expect(error.statusCode).toBe(403);
    expect(error.message).toBe("Access denied");
    expect(error.name).toBe("AppError");
  });

  test("Should create an AppError with 400 status code", () => {
    const message = "Invalid input";
    const statusCode = 400;

    const error = new AppError(message, statusCode);

    expect(error.statusCode).toBe(400);
    expect(error.message).toBe("Invalid input");
    expect(error.name).toBe("AppError");
  });

  test("Should generate a stack trace when AppError is created", () => {
    const message = "User not found";
    const statusCode = 404;

    const error = new AppError(message, statusCode);

    expect(error.stack).toBeDefined();
  });

  test("Should create an AppError when message is missing", () => {
    const error = new AppError(undefined, 400);

    expect(error.statusCode).toBe(400);
    expect(error.message).toBe("");
  });

  test("Should create an AppError when status code is missing", () => {
    const error = new AppError("Something went wrong", undefined);

    expect(error.statusCode).toBe(undefined);
    expect(error.message).toBe("Something went wrong");
  });
})