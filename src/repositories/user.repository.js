const pool = require("../config/db");

let users = [
  { id: 1, name: "John", email: "john@gmail.com" },
  { id: 2, name: "David", email: "david@gmail.com" },
];

// Get all users
const findAll = async () => {
  const query = "SELECT * FROM users ORDER BY id ASC";

  const result = await pool.query(query);

  return result.rows;
};

// Find user by ID
const findById = async (id) => {
  const query = "SELECT * FROM users WHERE id = $1";

  const result = await pool.query(query, [id]);

  return result.rows[0] || null;
};

// Find user by name
const findByName = async (name) => {
  const query = `SELECT * FROM users WHERE LOWER(name) = LOWER($1);`;

  const result = await pool.query(query, [name]);

  return result.rows[0] || null;
};

// Find user by email
const findByEmail = async (id, email) => {
  const query = `SELECT * FROM users WHERE email =  $1 and id != $2`;

  const result = await pool.query(query, [email, id]);

  return result.rows[0] || null;
};

// Create user
const create = async (userData) => {
  const { name, email, age } = userData;

  const query = `
    INSERT INTO users (name, email, age)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;

  const result = await pool.query(query, [name, email, age]);

  return result.rows[0];
};

// Update user
const update = async (id, updatedData) => {
  const { name, email, age } = updatedData;

  const query = `UPDATE users
    SET name = $1, email = $2, age = $3
    WHERE id = $4
    RETURNING *`;

  const result = await pool.query(query, [name, email, age, id]);

  return result.rows[0] || null;
};

// Update partial
const updatePartial = async (id, userData) => {

  const parameter = [id];
  const updates = [];

  const allowedFields = ["name", "email", "age"];

  for (const field of allowedFields) {
    if (Object.hasOwn(userData, field)) {
      parameter.push(userData[field]);
      updates.push(`${field} = $${parameter.length}`);
    }
  }

  if (updates.length === 0) {
    throw new Error("No fields provided for update");
  }


  const query = `
    UPDATE users
    SET ${updates.join(", ")}
    WHERE id = $1
    RETURNING *
  `;

  const result = await pool.query(query, parameter);

  return result.rows[0] || null;
};

// Delete user
const deleteById = async (id) => {
  const query = `DELETE FROM users WHERE id = $1 `;

  const result = await pool.query(query, [id]);

  return result.rowCount > 0;
};

module.exports = {
  findAll,
  findById,
  findByName,
  findByEmail,
  create,
  update,
  updatePartial,
  deleteById,
};
