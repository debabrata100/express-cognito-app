const express = require("express");
const router = express.Router();

const { authenticate } = require("../middleware/auth.middleware");

const { loadUser } = require("../middleware/load-user.middleware");

const { authorizeRoles } = require("../middleware/role.middleware");

const { createProduct } = require("../controllers/product.controller");

router.post(
  "/",
  authenticate,
  loadUser,
  authorizeRoles("admin"),
  createProduct,
);

module.exports = router;
