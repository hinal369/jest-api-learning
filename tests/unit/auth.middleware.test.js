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
});
