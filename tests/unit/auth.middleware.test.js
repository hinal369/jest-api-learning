require("dotenv").config({ quiet: true });
const jwt = require("jsonwebtoken");
const { authenticateUser } = require("../../src/middlewares/auth.middleware");

describe("auth middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      headers: {
        authorization: "Bearer valid-token",
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();
  });

  test("Should successfully verify a valid token", () => {
    const mockUser = {
      id: 1,
      email: "john@gmail.com",
    };

    jest.spyOn(jwt, "verify").mockReturnValue(mockUser);

    authenticateUser(req, res, next);

    expect(jwt.verify).toHaveBeenCalledWith(
      "valid-token",
      process.env.JWT_SECRET,
    );

    expect(req.user).toEqual(mockUser);
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("Should return 401 when user send a request without Authorization header", () => {
    req = {
      headers: {},
    };
    authenticateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Authentication token is required",
    });

    expect(next).not.toHaveBeenCalled();
    expect(jwt.verify).not.toHaveBeenCalled();
  });

  test("Should return 401 when user send a request with invalid token", () => {
    req = {
      headers: {
        authorization: "Bearer invalid-token",
      },
    };

    jest.spyOn(jwt, "verify").mockImplementation(() => {
      throw new Error("Invalid Token");
    });
    authenticateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(jwt.verify).toHaveBeenCalledWith(
      "invalid-token",
      process.env.JWT_SECRET,
    );
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid or expired token",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("Should return 401 when user sends an expired JWT token", () => {
    const expiredToken = jwt.sign(
      { id: 1, email: "john@gmail.com" },
      process.env.JWT_SECRET,
      { expiresIn: "-1s" },
    );

    req = {
      headers: {
        authorization: `Bearer ${expiredToken}`,
      },
    };

    authenticateUser(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid or expired token",
    });
  });

  test("Should return 401 when user sends a malformed JWT token", () => {
    req = {
      headers: {
        authorization: "Bearer invalid-token",
      },
    };

    authenticateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid or expired token",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("Should return 401 when user sends an token with incorrect jwt signature", () => {
    const token = jwt.sign({ id: 1, email: "john@gmail.com" }, "Secret-B");

    req = {
      headers: {
        authorization: `Bearer ${token}`,
      },
    };

    authenticateUser(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid or expired token",
    });
  });

  test("Should return 401 when JWT secret is missing", () => {
    // Arrange: Save the original secret
    const originalSecret = process.env.JWT_SECRET;

    // Generate a valid token using a different secret
    const token = jwt.sign({ id: 1, email: "john@gmail.com" }, "test-secret");

    // Remove JWT_SECRET temporarily
    delete process.env.JWT_SECRET;

    req = {
      headers: {
        authorization: `Bearer ${token}`,
      },
    };

    try {
      // Act
      authenticateUser(req, res, next);

      // Assert
      expect(next).not.toHaveBeenCalled();

      expect(res.status).toHaveBeenCalledWith(401);

      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid or expired token",
      });
    } finally {
      // Restore the original environment variable
      if (originalSecret === undefined) {
        delete process.env.JWT_SECRET;
      } else {
        process.env.JWT_SECRET = originalSecret;
      }
    }
  });
});
