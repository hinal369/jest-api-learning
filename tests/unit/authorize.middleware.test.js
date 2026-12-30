const { authorizeRole } = require("../../src/middlewares/authorize.middleware");

describe("authorizeRole", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      user: {
        role: "admin",
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();
  });

  test("Should admin user has permission ", () => {
    authorizeRole("admin")(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  test("Should denied the access for regular user", () => {
    req = {
      user: {
        role: "user",
      },
    };

    authorizeRole("admin")(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      message: "You are not authorized to access this resource",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("Should verify that a manager can access the resource when the allowed roles are admin and manager", () => {
    req = {
      user: {
        role: "manager",
      },
    };

    authorizeRole("admin" , "manager")(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  test("Should denied access for unauthenticated user", () => {
    req = {};

    authorizeRole("admin")(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Authentication required"
    });
    expect(next).not.toHaveBeenCalled();
  });
});
