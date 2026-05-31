const { pool } = require('../config/db');

const Customer = {
  create: async (data) => {
    const { customerNumber, firstName, lastName, telephone, address } = data;
    const [result] = await pool.query(
      'INSERT INTO customers (customerNumber, firstName, lastName, telephone, address) VALUES (?, ?, ?, ?, ?)',
      [customerNumber, firstName, lastName, telephone, address]
    );
    return { customerNumber, firstName, lastName, telephone, address };
  },

  findAll: async () => {
    const [rows] = await pool.query('SELECT * FROM customers ORDER BY created_at DESC');
    return rows;
  },

  findByNumber: async (customerNumber) => {
    const [rows] = await pool.query('SELECT * FROM customers WHERE customerNumber = ?', [customerNumber]);
    return rows[0] || null;
  }
};

module.exports = Customer;
