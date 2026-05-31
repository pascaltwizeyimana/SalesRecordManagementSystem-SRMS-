const { pool } = require('../config/db');

const Product = {
  create: async (data) => {
    const { productCode, productName, quantitySold, unitPrice } = data;
    const [result] = await pool.query(
      'INSERT INTO products (productCode, productName, quantitySold, unitPrice) VALUES (?, ?, ?, ?)',
      [productCode, productName, quantitySold, unitPrice]
    );
    return { productCode, productName, quantitySold, unitPrice };
  },

  findAll: async () => {
    const [rows] = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    return rows;
  },

  findByCode: async (productCode) => {
    const [rows] = await pool.query('SELECT * FROM products WHERE productCode = ?', [productCode]);
    return rows[0] || null;
  }
};

module.exports = Product;
