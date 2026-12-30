const {
  validateUser,
} = require("../../src/middlewares/validateUser.middleware");

describe("validateUser middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      body: {
        name: "John",
        email: "john@gmail.com",
        age: 25,
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();
  });

  test("Should verify that a valid user request passes validation", () => {
    validateUser(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  test("Should reject validation middleware when name is empty string", () => {
    req = {
      body: {
        name: "",
        email: "john@gmail.com",
        age: 25,
      },
    };

    validateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Name, email and age are required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("Should reject validation middleware when email is missing", () => {
    req = {
      body: {
        name: "John",
        email: "",
        age: 25,
      },
    };

    validateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Name, email and age are required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("Should reject validation middleware when age is missing", () => {
    req = {
      body: {
        name: "John",
        email: "john@gmail.com",
        age: null,
      },
    };

    validateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Name, email and age are required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("Should reject validation when age is provided as a string", () => {
    req = {
      body: {
        name: "John",
        email: "john@gmail.com",
        age: "25",
      },
    };

    validateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Age must be a number and at least 18",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("Should reject validation when age is less than 18", () => {
    req = {
      body: {
        name: "John",
        email: "john@gmail.com",
        age: 16,
      },
    };

    validateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Age must be a number and at least 18",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("Should pass validation when age is 18", () => {
    req = {
      body: {
        name: "John",
        email: "john@gmail.com",
        age: 18,
      },
    };

    validateUser(req, res, next);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });

  test("Should reject validation when age is 0", () => {
    req = {
      body: {
        name: "John",
        email: "john@gmail.com",
        age: 0,
      },
    };

    validateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Age must be a number and at least 18",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("Should reject validation when age is undefined", () => {
    req = {
      body: {
        name: "John",
        email: "john@gmail.com",
        age: undefined,
      },
    };

    validateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Name, email and age are required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  
  test("Should reject validation when request body is completely missing", () => {
    req = {};

    validateUser(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Name, email and age are required",
    });
    expect(next).not.toHaveBeenCalled();
  });
});
