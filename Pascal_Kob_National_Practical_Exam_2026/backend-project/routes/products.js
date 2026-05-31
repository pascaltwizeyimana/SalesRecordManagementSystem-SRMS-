const express = require('express');
const Product = require('../models/Product');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { productCode, productName, quantitySold, unitPrice } = req.body;
    const existing = await Product.findByCode(productCode);
    if (existing) {
      return res.status(400).json({ message: 'Product code already exists' });
    }
    const product = await Product.create({ productCode, productName, quantitySold, unitPrice });
    res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    console.error('Get products error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:productCode', auth, async (req, res) => {
  try {
    const product = await Product.findByCode(req.params.productCode);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    console.error('Get product error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
