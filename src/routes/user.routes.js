const express = require("express");
const router = express.Router();

const { authenticate } = require("../middleware/auth.middleware");

const { loadUser } = require("../middleware/load-user.middleware");

router.get("/me", authenticate, loadUser, (req, res) => {
  res.json(req.user);
});

module.exports = router;
