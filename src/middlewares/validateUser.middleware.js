const validateUser = (req, res, next) => {
  const { name, email, age } = req.body || {};

  if (!name || !email || age === undefined || age === null) {
    return res.status(400).json({
      message: "Name, email and age are required",
    });
  }

  if (typeof age !== "number" || age < 18) {
    return res.status(400).json({
      message: "Age must be a number and at least 18",
    });
  }

  next();
};

module.exports = { validateUser };