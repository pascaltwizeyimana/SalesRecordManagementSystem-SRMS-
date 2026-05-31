const express = require('express');
const Customer = require('../models/Customer');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { customerNumber, firstName, lastName, telephone, address } = req.body;
    const existing = await Customer.findByNumber(customerNumber);
    if (existing) {
      return res.status(400).json({ message: 'Customer number already exists' });
    }
    const customer = await Customer.create({ customerNumber, firstName, lastName, telephone, address });
    res.status(201).json(customer);
  } catch (error) {
    console.error('Create customer error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const customers = await Customer.findAll();
    res.json(customers);
  } catch (error) {
    console.error('Get customers error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:customerNumber', auth, async (req, res) => {
  try {
    const customer = await Customer.findByNumber(req.params.customerNumber);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (error) {
    console.error('Get customer error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
