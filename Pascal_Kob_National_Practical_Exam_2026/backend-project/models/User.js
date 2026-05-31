const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
  create: async (username, hashedPassword) => {
    const [result] = await pool.query(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username, hashedPassword]
    );
    return { id: result.insertId, username };
  },

  findByUsername: async (username) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0] || null;
  },

  seedDefault: async () => {
    try {
      const existing = await User.findByUsername('admin');
      if (!existing) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);
        await User.create('admin', hashedPassword);
        console.log('Default user created: admin / admin123');
      }
    } catch (error) {
      console.error('Seed user error:', error.message);
    }
  }
};

module.exports = User;
