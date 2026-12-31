const axios = require("axios");
const createPayment = require("../../src/services/payment.service");

describe("Payment", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("Should create payment successfully", async () => {
    const mockData = {
      data: {
        id: "pay_123",
        amount: 500,
        currency: "INR",
        status: "success",
      },
    };

    jest.spyOn(axios, "post").mockResolvedValue(mockData);

    const response = await createPayment(500);

    expect(response).toEqual({
      id: "pay_123",
      amount: 500,
      currency: "INR",
      status: "success",
    });
    expect(axios.post).toHaveBeenCalledWith(
      "https://payment-gateway.example.com/payments",
      {
        amount: 500,
        currency: "INR",
      },
    );
    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  test("Should handle payment gateway failure", async () => {
    const error = new Error("Payment gateway unavailable");

    jest.spyOn(axios, "post").mockRejectedValue(error);

    const promise = createPayment(500);

    await expect(promise).rejects.toThrow("Payment gateway unavailable");
    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  test("Should return declined payment status when payment is rejected", async () => {
    const mockData = {
      data: {
        id: "pay_456",
        amount: 500,
        currency: "INR",
        status: "declined",
        message: "Insufficient funds",
      },
    };

    jest.spyOn(axios, "post").mockResolvedValue(mockData);

    const response = await createPayment(500);

    expect(response.status).toBe("declined");
    expect(response.message).toBe("Insufficient funds");
    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  test("Should throw error when payment amount is zero", async () => {
    jest.spyOn(axios, "post");

    const promise = createPayment(0);

    await expect(promise).rejects.toThrow("Invalid payment amount");

    expect(axios.post).not.toHaveBeenCalled();
  });

  test("Should throw error when payment amount is negative", async () => {
    jest.spyOn(axios, "post");

    const promise = createPayment(-100);

    await expect(promise).rejects.toThrow("Invalid payment amount");

    expect(axios.post).not.toHaveBeenCalled();
  });
});
