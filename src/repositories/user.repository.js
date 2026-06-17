const pool = require("../config/db");

async function findByCognitoSub(cognitoSub) {
  const result = await pool.query(
    `
    SELECT *
    FROM users
    WHERE cognito_sub = $1
    `,
    [cognitoSub],
  );

  return result.rows[0];
}

async function createUser({ cognitoSub, email }) {
  const result = await pool.query(
    `
    INSERT INTO users (
      cognito_sub,
      email
    )
    VALUES ($1, $2)
    RETURNING *
    `,
    [cognitoSub, email],
  );

  return result.rows[0];
}

async function findById(id) {
  const result = await pool.query(
    `
    SELECT *
    FROM users
    WHERE id = $1
    `,
    [id],
  );

  return result.rows[0];
}

module.exports = {
  findByCognitoSub,
  createUser,
  findById,
};
