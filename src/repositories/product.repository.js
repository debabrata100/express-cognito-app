const pool = require("../config/db");

async function createProduct({ name, description, price, stock }) {
  const result = await pool.query(
    `
    INSERT INTO products (
      name,
      description,
      price,
      stock
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *
    `,
    [name, description, price, stock],
  );

  return result.rows[0];
}

module.exports = {
  createProduct,
};
