const router = require('express').Router();
const { readDb, writeDb } = require('../utils/jsonDb');
const verifyToken = require('../middleware/auth');

// Get watchlist
router.get('/', verifyToken, (req, res) => {
    try {
        const db = readDb();
        const stocks = db.stocks.filter(s => s.userId === req.user._id);
        res.json(stocks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add to watchlist
router.post('/', verifyToken, (req, res) => {
    try {
        const db = readDb();
        const newStock = {
            _id: Date.now().toString(),
            userId: req.user._id,
            symbol: req.body.symbol,
            name: req.body.name,
            createdAt: new Date()
        };
        db.stocks.push(newStock);
        writeDb(db);
        res.json(newStock);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Remove from watchlist
router.delete('/:id', verifyToken, (req, res) => {
    try {
        const db = readDb();
        const initialLength = db.stocks.length;
        db.stocks = db.stocks.filter(s => !(s._id === req.params.id && s.userId === req.user._id));

        if (db.stocks.length === initialLength) return res.status(404).json({ message: 'Stock not found' });

        writeDb(db);
        res.json({ message: 'Stock removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
