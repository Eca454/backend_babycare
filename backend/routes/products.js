const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all products
router.get('/', async (req, res) => {
    try {
        const [products] = await db.query('SELECT * FROM products ORDER BY id ASC');
        res.json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET single product
router.get('/:id', async (req, res) => {
    try {
        const [product] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (product.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, data: product[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST create product
router.post('/', async (req, res) => {
    try {
        const { name, price, category, image, description, stock } = req.body;
        const [result] = await db.query(
            'INSERT INTO products (name, price, category, image, description, stock) VALUES (?, ?, ?, ?, ?, ?)',
            [name, price, category, image, description, stock || 100]
        );
        res.status(201).json({ 
            success: true, 
            message: 'Product created successfully',
            data: { id: result.insertId, ...req.body }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// PUT update product
router.put('/:id', async (req, res) => {
    try {
        const { name, price, category, image, description, stock } = req.body;
        const [result] = await db.query(
            'UPDATE products SET name = ?, price = ?, category = ?, image = ?, description = ?, stock = ? WHERE id = ?',
            [name, price, category, image, description, stock, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, message: 'Product updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// DELETE product
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET products by category
router.get('/category/:category', async (req, res) => {
    try {
        const [products] = await db.query('SELECT * FROM products WHERE category = ?', [req.params.category]);
        res.json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
