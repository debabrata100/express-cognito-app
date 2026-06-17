const userRepository = require("../repositories/user.repository");

async function syncUser({ cognitoSub, email }) {
  let user = await userRepository.findByCognitoSub(cognitoSub);

  if (user) {
    return user;
  }

  user = await userRepository.createUser({
    cognitoSub,
    email,
  });

  return user;
}

module.exports = {
  syncUser,
};
