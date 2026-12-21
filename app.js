const express = require("express");

const app = express();

app.use(express.json());

const users = [
  { id: 1, name: "John", email: "john@gmail.com" },
  { id: 2, name: "David", email: "david@gmail.com" },
];

const resetUsers = () => {
  users.splice(
    0,
    users.length,
    { id: 1, name: "John", email: "john@gmail.com" },
    { id: 2, name: "David", email: "david@gmail.com" },
  );
};

// Get all users
app.get("/users", (req, res) => {
  return res.status(200).json(users);
});

// Get user by id
app.get("/users/:id", (req, res) => {
  const user = users.find((user) => user.id == Number(req.params.id));

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  return res.status(200).json(user);
});

// Create user
app.post("/users", (req, res) => {
  let { name } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Name must be a non-empty string",
    });
  }

  const trimmedName = name.trim();
  if (trimmedName.length < 3 || trimmedName.length > 20)
    return res.status(400).json({
      message: "Name length must be minimum 3 or maximum 20 characters",
    });

  const isUserNotUnique = users.find(
    (user) => user.name.toLowerCase() === trimmedName.toLowerCase(),
  );

  if (isUserNotUnique)
    return res.status(409).json({
      message: `User already created with an existing name "${trimmedName}"`,
    });

  const user = {
    id: users.length + 1,
    name: trimmedName,
  };

  users.push(user);

  return res.status(201).json({
    user,
    message: "User has been successfully created",
  });
});

// Update user
app.put("/users/:id", (req, res) => {
  const id = req.params.id;
  let user = users.find((user) => user.id === Number(id));
  let { name } = req.body;

  if (!user) {
    return res.status(404).json({ message: "User not Found" });
  }

  user.name = name;

  return res.status(200).json({
    user,
    message: "User successfully updated",
  });
});

// Delete user
app.delete("/users/:id", (req, res) => {
  const { id } = req.params;
  const userIndex = users.findIndex((user) => user.id === Number(id));

  if (userIndex === -1) {
    return res.status(404).json({
      message: "User not Found",
    });
  }

  users.splice(userIndex, 1);

  return res.status(200).json({
    message: "User deleted successfully",
  });
});

// Update specific field
app.patch("/users/:id", (req, res) => {
  const { id } = req.params;
  const { email, name } = req.body;

  const user = users.find((user) => user.id === Number(id));

  if (!user)
    return res.status(404).json({
      message: "User not Found",
    });

  if (Object.keys(req.body).length === 0)
    return res.status(400).json({
      message: "At least one field is required for update",
    });

  const allowedFields = ["name", "email"];

  const invalidFields = Object.keys(req.body).filter(
    (key) => !allowedFields.includes(key),
  );

  if (invalidFields.length > 0)
    return res.status(400).json({
      message: "Only name and email fields are allowed",
      invalidFields,
    });

  if (Object.hasOwn(req.body, "name")) {
    if (typeof name !== "string" || !name.trim())
      return res.status(400).json({
        message: "Name must be a non-empty string",
      });
  }

  if (Object.hasOwn(req.body, "email")) {
    if (typeof email !== "string" || !email.trim())
      return res.status(400).json({
        message: "Email must be a non-empty string",
      });

    const isEmailExist = users.find(
      (existingUser) => existingUser.email === email.trim() && existingUser.id !== user.id,
    );

    if (isEmailExist)
      return res.status(409).json({
        message: "Email already exists",
      }); 
  }

  if (Object.hasOwn(req.body, "name")) user.name = name.trim();
  if (Object.hasOwn(req.body, "email")) user.email = email.trim();
 
  return res.status(200).json({
    user,
    message: "User successfully updated",
  });
});

app.listen(3000, () => {
  console.log("http://localhost:3000");
});

module.exports = {
  app,
  resetUsers,
};
