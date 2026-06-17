const userRepository = require("../repositories/user.repository");

async function loadUser(req, res, next) {
  try {
    const cognitoSub = req.user.sub;

    const user = await userRepository.findByCognitoSub(cognitoSub);

    if (!user) {
      return res.status(401).json({
        message: "Local user not found",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  loadUser,
};
