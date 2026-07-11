const express = require('express');
const router = express.Router();
const db = require('../config/db');
const axios = require('axios');

const ONGKIR = 20000;

// Helper: Send WhatsApp notification to owner
async function sendWhatsAppNotif(order, items) {
    const apiToken = process.env.WA_API_TOKEN;
    const apiUrl = process.env.WA_API_URL;
    const ownerPhone = process.env.OWNER_PHONE;

    if (!apiToken || !ownerPhone) {
        console.log('WA config belum diset, melewati notifikasi WA');
        return;
    }

    const itemsList = items.map(i => `- ${i.product_name} x${i.qty} = Rp ${i.subtotal.toLocaleString('id-ID')}`).join('\n');
    const message = `🛒 *PESANAN BARU MASUK!*\n\n` +
        `📦 *No. Resi:* ${order.resi}\n` +
        `👤 *Nama:* ${order.customer_name}\n` +
        `📱 *HP:* ${order.customer_phone}\n` +
        `📍 *Alamat:* ${order.customer_address}\n\n` +
        `🛍️ *Detail Produk:*\n${itemsList}\n\n` +
        `💳 *Metode Bayar:* ${order.payment_method}\n` +
        `💰 *Total Bayar:* Rp ${order.total.toLocaleString('id-ID')}\n\n` +
        `📅 *Tanggal:* ${order.order_date}\n\n` +
        `Segera proses pesanan ini! 🚀`;

    try {
        await axios.post(apiUrl, {
            target: ownerPhone,
            message: message
        }, {
            headers: { 'Authorization': apiToken }
        });
        console.log('Notifikasi WA terkirim ke owner');
    } catch (err) {
        console.error('Gagal kirim WA:', err.message);
    }
}

// POST checkout - create new order
router.post('/checkout', async (req, res) => {
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        const { user_email, customer_name, customer_phone, customer_address, payment_method, items } = req.body;

        if (!user_email || !customer_name || !customer_phone || !customer_address || !payment_method || !items?.length) {
            return res.status(400).json({ success: false, message: 'Semua field wajib diisi' });
        }

        // Validate & calculate subtotal
        const subtotal = items.reduce((acc, item) => acc + (item.price * item.qty), 0);
        const total = subtotal + ONGKIR;
        const resi = 'BC-' + Math.floor(100000 + Math.random() * 900000);
        const order_date = new Date().toISOString().split('T')[0];

        // Insert order
        const [orderResult] = await conn.query(
            'INSERT INTO orders (resi, user_email, customer_name, customer_phone, customer_address, payment_method, subtotal, shipping_cost, total, order_date) VALUES (?,?,?,?,?,?,?,?,?,?)',
            [resi, user_email, customer_name, customer_phone, customer_address, payment_method, subtotal, ONGKIR, total, order_date]
        );

        const orderId = orderResult.insertId;

        // Insert order items
        for (const item of items) {
            await conn.query(
                'INSERT INTO order_items (order_id, product_id, product_name, price, qty, subtotal) VALUES (?,?,?,?,?,?)',
                [orderId, item.id, item.name, item.price, item.qty, item.price * item.qty]
            );
        }

        await conn.commit();

        // Kirim notif WA ke owner
        const orderData = { resi, customer_name, customer_phone, customer_address, payment_method, total, order_date };
        await sendWhatsAppNotif(orderData, items);

        res.status(201).json({
            success: true,
            message: 'Pesanan berhasil dibuat',
            data: { orderId, resi, total }
        });
    } catch (error) {
        await conn.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally {
        conn.release();
    }
});

// GET all orders (admin)
router.get('/', async (req, res) => {
    try {
        const [orders] = await db.query(
            'SELECT * FROM orders ORDER BY created_at DESC'
        );
        // Hitung total omset
        const totalOmset = orders.reduce((acc, o) => acc + o.total, 0);
        res.json({ success: true, data: orders, totalOmset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET order by resi (tracking)
router.get('/track/:resi', async (req, res) => {
    try {
        const [order] = await db.query('SELECT * FROM orders WHERE resi = ?', [req.params.resi]);
        if (order.length === 0) {
            return res.status(404).json({ success: false, message: 'Resi tidak ditemukan' });
        }
        const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [order[0].id]);
        res.json({ success: true, data: { ...order[0], items } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET orders by user email
router.get('/user/:email', async (req, res) => {
    try {
        const [orders] = await db.query(
            'SELECT * FROM orders WHERE user_email = ? ORDER BY created_at DESC',
            [req.params.email]
        );
        res.json({ success: true, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET single order with items
router.get('/:id', async (req, res) => {
    try {
        const [order] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
        if (order.length === 0) {
            return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
        }
        const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [req.params.id]);
        res.json({ success: true, data: { ...order[0], items } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// PUT update order status (admin)
router.put('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const validStatus = ['Pending', 'Diproses', 'Dikirim', 'Selesai'];
        if (!validStatus.includes(status)) {
            return res.status(400).json({ success: false, message: 'Status tidak valid' });
        }
        const [result] = await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
        }
        res.json({ success: true, message: 'Status berhasil diupdate' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
