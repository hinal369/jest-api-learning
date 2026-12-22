const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserPartial,
  deleteUser,
} = require("../services/user.service");

const getAllUsersController = (req, res) => {
  try {
    const users = getAllUsers();
    return res.status(200).json({ users, message: "Ok" });
  } catch (error) {
    console.error("Get users error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const getUserByIdController = (req, res) => {
  try {
    const { id } = req.params;
    const user = getUserById(Number(id));

    if (!user) return res.status(404).json({ error: "User not found" });

    return res.status(200).json({ user, message: "Ok" });
  } catch (error) {
    console.error("Get users error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const createUserController = (req, res) => {
  try {
    const { name } = req.body;

    const result = createUser(name);

    if (result.error)
      return res.status(result.statusCode).json({ error: result.error });

    return res.status(201).json({
      user: result.user,
      message: "User has been successfully created",
    });
  } catch (error) {
    console.error("Create users error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const updateUserController = (req, res) => {
  try {
    const id = req.params.id;
    const user = updateUser(id, req.body);

    if (!user)
      return res.status(404).json({
        error: "User not found",
      });

    return res.status(200).json({
      user,
      message: "User successfully updated",
    });
  } catch (error) {
    console.error("Update users error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const updateUserPartialController = (req, res) => {
  try {
    const { id } = req.params;

    const result = updateUserPartial(id, req.body);

    if (result.error) {
      return res.status(result.statusCode).json({
        error: result.error,
        ...(result.invalidFields && {
          invalidFields: result.invalidFields,
        }),
      });
    }

    return res.status(200).json({
      user: result.user,
      message: "User successfully updated",
    });
  } catch (error) {
    console.error("Partial update user error:", error);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const deleteUserController = (req, res) => {
  try {
    const { id } = req.params;

    const isUserDeleted = deleteUser(id);

    if (!isUserDeleted) 
      return res.status(404).json({
        error: "User not found",
      })

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete users error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = {
  getAllUsersController,
  getUserByIdController,
  createUserController,
  updateUserController,
  deleteUserController,
  updateUserPartialController,
};
