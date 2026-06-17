const productRepository = require("../repositories/product.repository");

async function createProduct(data) {
  if (!data.name || !data.price) {
    throw new Error("Name and price are required");
  }

  if (data.price <= 0) {
    throw new Error("Price must be greater than 0");
  }

  return await productRepository.createProduct(data);
}

module.exports = {
  createProduct,
};
