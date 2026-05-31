const { pool } = require('../config/db');

const Sale = {
  create: async (data) => {
    const { invoiceNumber, salesDate, paymentMethod, totalAmountPaid, customerNumber, items } = data;
    await pool.query(
      'INSERT INTO sales (invoiceNumber, salesDate, paymentMethod, totalAmountPaid, customerNumber) VALUES (?, ?, ?, ?, ?)',
      [invoiceNumber, salesDate, paymentMethod, totalAmountPaid, customerNumber]
    );
    if (items && items.length > 0) {
      for (const item of items) {
        const subtotal = item.quantity * item.unitPrice;
        await pool.query(
          'INSERT INTO sale_items (invoiceNumber, productCode, productName, quantity, unitPrice, subtotal) VALUES (?, ?, ?, ?, ?, ?)',
          [invoiceNumber, item.productCode, item.productName, item.quantity, item.unitPrice, subtotal]
        );
      }
    }
    return { invoiceNumber, salesDate, paymentMethod, totalAmountPaid, customerNumber, items };
  },

  findAll: async () => {
    const [sales] = await pool.query('SELECT * FROM sales ORDER BY created_at DESC');
    for (const sale of sales) {
      const [items] = await pool.query('SELECT * FROM sale_items WHERE invoiceNumber = ?', [sale.invoiceNumber]);
      sale.items = items;
    }
    return sales;
  },

  findByInvoice: async (invoiceNumber) => {
    const [rows] = await pool.query('SELECT * FROM sales WHERE invoiceNumber = ?', [invoiceNumber]);
    if (rows.length === 0) return null;
    const sale = rows[0];
    const [items] = await pool.query('SELECT * FROM sale_items WHERE invoiceNumber = ?', [invoiceNumber]);
    sale.items = items;
    return sale;
  },

  update: async (invoiceNumber, data) => {
    const { salesDate, paymentMethod, totalAmountPaid, customerNumber, items } = data;
    await pool.query(
      'UPDATE sales SET salesDate = ?, paymentMethod = ?, totalAmountPaid = ?, customerNumber = ? WHERE invoiceNumber = ?',
      [salesDate, paymentMethod, totalAmountPaid, customerNumber, invoiceNumber]
    );
    await pool.query('DELETE FROM sale_items WHERE invoiceNumber = ?', [invoiceNumber]);
    if (items && items.length > 0) {
      for (const item of items) {
        const subtotal = item.quantity * item.unitPrice;
        await pool.query(
          'INSERT INTO sale_items (invoiceNumber, productCode, productName, quantity, unitPrice, subtotal) VALUES (?, ?, ?, ?, ?, ?)',
          [invoiceNumber, item.productCode, item.productName, item.quantity, item.unitPrice, subtotal]
        );
      }
    }
    return { invoiceNumber, salesDate, paymentMethod, totalAmountPaid, customerNumber, items };
  },

  delete: async (invoiceNumber) => {
    await pool.query('DELETE FROM sale_items WHERE invoiceNumber = ?', [invoiceNumber]);
    const [result] = await pool.query('DELETE FROM sales WHERE invoiceNumber = ?', [invoiceNumber]);
    return result.affectedRows > 0;
  },

  findByDateRange: async (start, end) => {
    const [sales] = await pool.query(
      'SELECT * FROM sales WHERE salesDate >= ? AND salesDate <= ? ORDER BY salesDate DESC',
      [start, end]
    );
    for (const sale of sales) {
      const [items] = await pool.query('SELECT * FROM sale_items WHERE invoiceNumber = ?', [sale.invoiceNumber]);
      sale.items = items;
    }
    return sales;
  }
};

module.exports = Sale;
