const productService = require("../services/product.service");

async function createProduct(req, res) {
  try {
    const product = await productService.createProduct(req.body);

    return res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = {
  createProduct,
};
