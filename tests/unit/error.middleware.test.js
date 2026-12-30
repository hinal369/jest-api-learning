const { getUserByIdController } = require("../../src/controllers/user.controller");
const { errorHandler } = require("../../src/middlewares/error.middleware");
const AppError = require("../../src/utils/AppError");

describe("error middleware", () => {
  let req;
  let res;
  let next;
  let error;

  beforeEach(() => {
    req = {};

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();

    error = {
      statusCode: 404,
      message: "User not found",
    };
  });

  test("Should return the provided status code and error message", () => {
    error = {
      statusCode: 404,
      message: "User not found",
    };
    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "User not found",
      success: false,
    });
  });

  test("Should return the default status code when status code is missing", () => {
    error = {
      message: "Database connection failed",
    };
    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Database connection failed",
      success: false,
    });
  });

  test("Should return default error message when error message is missing", () => {
    error = {
      statusCode: 500,
    };
    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Internal Server Error",
      success: false,
    });
  });

  test("Should return default error message and status code when both are missing", () => {
    error = {};
    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Internal Server Error",
      success: false,
    });
  });

  test("Should handle a custom AppError correctly", () => {
    error = new AppError("User not found", 404);

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "User not found",
    });
  });

  test("Should handle a custom AppError correctly", () => {
    error = new AppError("User not found", 404);

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "User not found",
    });
  });
});
