const express = require("express");
const {
  getAllUsersController,
  getUserByIdController,
  createUserController,
  updateUserController,
  updateUserPartialController,
  deleteUserController,
} = require("../controllers/user.controller");

const router = express.Router();

router.get("/", getAllUsersController);

router.get("/:id", getUserByIdController);

router.post("/", createUserController);

router.put("/:id", updateUserController);

router.patch("/:id", updateUserPartialController);

router.delete("/:id", deleteUserController);

module.exports = router;
