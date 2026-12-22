let users = [
  { id: 1, name: "John", email: "john@gmail.com" },
  { id: 2, name: "David", email: "david@gmail.com" },
];

// Get all users
const findAll = () => {
  return users;
};

// Find user by ID
const findById = (id) => {
  return users.find((user) => user.id === Number(id));
};

// Find user by name
const findByName = (name) => {
  return users.find((user) => user.name.toLowerCase() === name.toLowerCase());
};

// Find user by email
const findByEmail = (id, email) => {
  const user = users.find(
    (existingUser) =>
      existingUser.email === email.trim() && existingUser.id !== Number(id),
  );

  return user
};

// Create user
const create = (userData) => {
  const newId =
    users.length > 0 ? Math.max(...users.map((user) => user.id)) + 1 : 1;

  const newUser = {
    id: newId,
    ...userData,
  };

  users.push(newUser);

  return newUser;
};

// Update user
const update = (id, updatedData) => {
  const user = findById(id);

  if (!user) return null;

  Object.assign(user, updatedData);

  return user;
};

// Update partial
const updatePartial = (id, userData) => {
  const user = findById(id);
  
  if (!user) return null;
  
  const { name, email } = userData;

  if (Object.hasOwn(userData, "name")) user.name = name.trim();
  if (Object.hasOwn(userData, "email")) user.email = email.trim();

  return user;
}

// Delete user
const deleteById = (id) => {
  const userIndex = users.findIndex((user) => user.id === Number(id));

  if (userIndex === -1) return false;

  users.splice(userIndex, 1);

  return true;
};

// Reset users for testing
const resetUsers = () => {
  users = [
    { id: 1, name: "John", email: "john@gmail.com" },
    { id: 2, name: "David", email: "david@gmail.com" },
  ];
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
  resetUsers,
};
