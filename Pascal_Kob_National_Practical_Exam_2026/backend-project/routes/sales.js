const express = require('express');
const Sale = require('../models/Sale');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { invoiceNumber, salesDate, paymentMethod, totalAmountPaid, customerNumber, items } = req.body;
    const existing = await Sale.findByInvoice(invoiceNumber);
    if (existing) {
      return res.status(400).json({ message: 'Invoice number already exists' });
    }
    const sale = await Sale.create({
      invoiceNumber,
      salesDate: salesDate || new Date().toISOString().split('T')[0],
      paymentMethod,
      totalAmountPaid,
      customerNumber,
      items: items || []
    });
    res.status(201).json(sale);
  } catch (error) {
    console.error('Create sale error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const sales = await Sale.findAll();
    res.json(sales);
  } catch (error) {
    console.error('Get sales error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:invoiceNumber', auth, async (req, res) => {
  try {
    const sale = await Sale.findByInvoice(req.params.invoiceNumber);
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sale);
  } catch (error) {
    console.error('Get sale error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:invoiceNumber', auth, async (req, res) => {
  try {
    const { salesDate, paymentMethod, totalAmountPaid, customerNumber, items } = req.body;
    const sale = await Sale.update(req.params.invoiceNumber, {
      salesDate, paymentMethod, totalAmountPaid, customerNumber, items: items || []
    });
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sale);
  } catch (error) {
    console.error('Update sale error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:invoiceNumber', auth, async (req, res) => {
  try {
    const deleted = await Sale.delete(req.params.invoiceNumber);
    if (!deleted) return res.status(404).json({ message: 'Sale not found' });
    res.json({ message: 'Sale deleted successfully' });
  } catch (error) {
    console.error('Delete sale error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
