const express = require("express");
const router = require("./routes/user.routes");
const { errorHandler } = require("./middlewares/error.middleware");

const app = express();

app.use(express.json());

app.use("/users", router);

app.use(errorHandler);

module.exports = app;