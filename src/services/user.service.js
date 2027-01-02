const pool = require("../config/db");
const {
  findAll,
  findById,
  findByName,
  create,
  update,
  findByEmail,
  updatePartial,
  deleteById,
} = require("../repositories/user.repository");
const AppError = require("../utils/AppError");

const getAllUsers = () => {
  const users = findAll();
  return users;
};

const getUserById = (id) => {
  const user = findById(id);
  return user;
};

const createUser = async (name) => {
  if (typeof name !== "string" || !name.trim())
    return {
      error: "Name must be a non-empty string",
      statusCode: 400,
    };

  const trimmedName = name.trim();

  if (trimmedName.length < 3 || trimmedName.length > 20)
    return {
      error: "Name length must be minimum 3 or maximum 20 characters",
      statusCode: 400,
    };

  const isUserNotUnique = findByName(trimmedName);

  if (isUserNotUnique)
    return {
      error: `User already created with an existing name "${trimmedName}"`,
      statusCode: 409,
    };

  const query = `
    INSERT INTO users (name, email, age)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;

  const result = await pool.query(query, [name, email, age]);

  return {
    user: result.rows[0],
  };
};
const updateUser = (id, userData) => {
  const user = update(id, userData);
  return user;
};

const updateUserPartial = (id, userData) => {
  // Handle missing or invalid request body
  if (
    !userData ||
    typeof userData !== "object" ||
    Array.isArray(userData)
  ) {
    return {
      statusCode: 400,
      error: "At least one field is required for update",
    };
  }

  const user = findById(id);

  if (!user) {
    return {
      error: "User not found",
      statusCode: 404,
    };
  }

  // Empty body validation
  if (Object.keys(userData).length === 0) {
    return {
      statusCode: 400,
      error: "At least one field is required for update",
    };
  }

  // Allowed fields validation
  const allowedFields = ["name", "email"];

  const invalidFields = Object.keys(userData).filter(
    (key) => !allowedFields.includes(key),
  );

  if (invalidFields.length > 0) {
    return {
      statusCode: 400,
      error: "Only name and email fields are allowed",
      invalidFields,
    };
  }

  const { name, email } = userData;

  // Name validation
  if (Object.hasOwn(userData, "name")) {
    if (typeof name !== "string" || !name.trim()) {
      return {
        statusCode: 400,
        error: "Name must be a non-empty string",
      };
    }
  }

  // Email validation
  if (Object.hasOwn(userData, "email")) {
    if (typeof email !== "string" || !email.trim()) {
      return {
        statusCode: 400,
        error: "Email must be a non-empty string",
      };
    }

    const isEmailExist = findByEmail(user.id, email);

    if (isEmailExist) {
      return {
        statusCode: 409,
        error: "Email already exists",
      };
    }
  }

  // Update only after all validations pass
  const updatedUser = updatePartial(id, userData);

  return {
    user: updatedUser,
  };
};

const deleteUser = (id) => {
  const isDeleted = deleteById(id);

  return isDeleted;
}

const getUser = async (id) => {
  throw new AppError("User not found", 404);
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserPartial,
  deleteUser,
  getUser
};
