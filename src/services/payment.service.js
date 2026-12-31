const axios = require("axios");

const createPayment = async (amount) => {
  if (amount <= 0) 
    throw new Error("Invalid payment amount");

  const response = await axios.post(
    "https://payment-gateway.example.com/payments",
    {
      amount,
      currency: "INR",
    }
  );

  return response.data;
};

module.exports = createPayment;