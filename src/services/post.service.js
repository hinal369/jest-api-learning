const axios = require("axios");

const getPostById = async (id) => {
  const response = await axios.get(
    `https://jsonplaceholder.typicode.com/posts/${id}`
  );

  return response.data;
};

module.exports = getPostById;