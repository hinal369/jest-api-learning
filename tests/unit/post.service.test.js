const axios = require("axios");
const getPostById = require("../../src/services/post.service");

describe("Post service", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("Should return post data when API call is successful", async () => {
    jest.spyOn(axios, "get").mockResolvedValue({
      data: {
        id: 1,
        title: "Test Post",
        body: "This is a test post",
        userId: 1,
      },
    });

    const response = await getPostById(1);

    expect(response).toEqual({
      id: 1,
      title: "Test Post",
      body: "This is a test post",
      userId: 1,
    });
    expect(axios.get).toHaveBeenCalledWith(
      `https://jsonplaceholder.typicode.com/posts/1`,
    );
    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  test("Should throw error when external API request fails", async () => {
    jest.spyOn(axios, "get").mockRejectedValue(new Error("Network Error"));

    await expect(getPostById(1)).rejects.toThrow("Network Error");
  });

  test("Should preserve the original error when API request fails", async () => {
    jest
      .spyOn(axios, "get")
      .mockRejectedValue(new Error("Service unavailable"));

    const promise = getPostById(1);

    await expect(promise).rejects.toThrow("Service unavailable");
    await expect(promise).rejects.toBeInstanceOf(Error);
  });

  test("Should handle external API 500 error", async () => {
    const error = new Error("Request failed with status code 500");

    error.response = {
      status: 500,
      data: {
        message: "Internal Server Error",
      },
    };

    jest.spyOn(axios, "get").mockRejectedValue(error);

    const promise = getPostById(1);

    await expect(promise).rejects.toThrow(
      "Request failed with status code 500",
    );
    await expect(promise).rejects.toMatchObject({
      response: {
        status: 500,
      },
    });
    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  test("Should handle external API 400 error", async () => {
    const error = new Error("Request failed with status code 400");

    error.response = {
      status: 400,
      data: {
        message: "Invalid request",
      },
    };

    jest.spyOn(axios, "get").mockRejectedValue(error);

    const promise = getPostById(1);

    await expect(promise).rejects.toThrow(
      "Request failed with status code 400",
    );
    await expect(promise).rejects.toMatchObject({
      response: {
        status: 400,
        data: {
          message: "Invalid request",
        },
      },
    });
    expect(axios.get).toHaveBeenCalledTimes(1);
  });
});
