const cognitoService = require("../services/cognito.service");
const jwt = require("jsonwebtoken");
const userService = require("../services/user.service");

async function signup(req, res) {
  try {
    const { email, password } = req.body;

    const result = await cognitoService.signUp({
      email,
      password,
    });

    return res.status(201).json({
      success: true,
      message: "User created in Cognito",
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    const result = await cognitoService.login({
      email,
      password,
    });

    const idToken = result.AuthenticationResult.IdToken;

    const decoded = jwt.decode(idToken);

    const localUser = await userService.syncUser({
      cognitoSub: decoded.sub,
      email: decoded.email,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: localUser,
      tokens: result.AuthenticationResult,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
}

async function login2(req, res) {
  try {
    const { email, password } = req.body;

    const result = await cognitoService.login({
      email,
      password,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      tokens: result.AuthenticationResult,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
}

module.exports = {
  signup,
  login,
};
