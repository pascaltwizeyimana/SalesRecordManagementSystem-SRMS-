const express = require('express');
const Sale = require('../models/Sale');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const { pool } = require('../config/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

const getDateRange = (period) => {
  const now = new Date();
  let start;

  switch (period) {
    case 'daily':
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'weekly':
      const dayOfWeek = now.getDay();
      const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      start = new Date(now.getFullYear(), now.getMonth(), diff);
      break;
    case 'monthly':
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    default:
      start = new Date(0);
  }

  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const fmt = (d) => d.toISOString().split('T')[0];
  return { start: fmt(start), end: fmt(end) };
};

router.get('/sales/:period', auth, async (req, res) => {
  try {
    const { start, end } = getDateRange(req.params.period);
    const sales = await Sale.findByDateRange(start, end);
    const totalRevenue = sales.reduce((sum, s) => sum + Number(s.totalAmountPaid), 0);
    const totalTransactions = sales.length;

    res.json({
      period: req.params.period,
      startDate: start,
      endDate: end,
      totalRevenue,
      totalTransactions,
      sales
    });
  } catch (error) {
    console.error('Sales report error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/customers/:period', auth, async (req, res) => {
  try {
    const { start, end } = getDateRange(req.params.period);
    const sales = await Sale.findByDateRange(start, end);
    const customerNumbers = [...new Set(sales.map(s => s.customerNumber))];
    const customers = [];
    for (const cn of customerNumbers) {
      const c = await Customer.findByNumber(cn);
      if (c) {
        const customerSales = sales.filter(s => s.customerNumber === cn);
        const totalSpent = customerSales.reduce((sum, s) => sum + Number(s.totalAmountPaid), 0);
        customers.push({
          customerNumber: c.customerNumber,
          firstName: c.firstName,
          lastName: c.lastName,
          telephone: c.telephone,
          totalTransactions: customerSales.length,
          totalSpent
        });
      }
    }

    res.json({
      period: req.params.period,
      startDate: start,
      endDate: end,
      totalCustomers: customers.length,
      customers
    });
  } catch (error) {
    console.error('Customer report error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/products/:period', auth, async (req, res) => {
  try {
    const { start, end } = getDateRange(req.params.period);
    const sales = await Sale.findByDateRange(start, end);

    const productSales = {};
    for (const sale of sales) {
      for (const item of sale.items || []) {
        if (!productSales[item.productCode]) {
          productSales[item.productCode] = {
            productCode: item.productCode,
            productName: item.productName,
            totalQuantity: 0,
            totalRevenue: 0,
            transactionCount: 0
          };
        }
        productSales[item.productCode].totalQuantity += item.quantity;
        productSales[item.productCode].totalRevenue += Number(item.subtotal);
        productSales[item.productCode].transactionCount += 1;
      }
    }

    const products = await Product.findAll();
    for (const prod of products) {
      if (!productSales[prod.productCode]) {
        productSales[prod.productCode] = {
          productCode: prod.productCode,
          productName: prod.productName,
          totalQuantity: 0,
          totalRevenue: 0,
          transactionCount: 0
        };
      }
    }

    res.json({
      period: req.params.period,
      startDate: start,
      endDate: end,
      totalProducts: Object.keys(productSales).length,
      products: Object.values(productSales)
    });
  } catch (error) {
    console.error('Product report error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
