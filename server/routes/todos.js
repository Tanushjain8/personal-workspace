const router = require('express').Router();
const { readDb, writeDb } = require('../utils/jsonDb');
const verifyToken = require('../middleware/auth');

// Get all todos
router.get('/', verifyToken, (req, res) => {
    try {
        const db = readDb();
        const todos = db.todos.filter(t => t.userId === req.user._id);
        res.json(todos);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add todo
router.post('/', verifyToken, (req, res) => {
    try {
        const db = readDb();
        const newTodo = {
            _id: Date.now().toString(),
            userId: req.user._id,
            text: req.body.text,
            completed: false,
            createdAt: new Date()
        };
        db.todos.push(newTodo);
        writeDb(db);
        res.json(newTodo);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Toggle/Update todo
router.put('/:id', verifyToken, (req, res) => {
    try {
        const db = readDb();
        const todoIndex = db.todos.findIndex(t => t._id === req.params.id && t.userId === req.user._id);

        if (todoIndex === -1) return res.status(404).json({ message: 'Todo not found' });

        db.todos[todoIndex] = { ...db.todos[todoIndex], ...req.body };
        writeDb(db);
        res.json(db.todos[todoIndex]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete todo
router.delete('/:id', verifyToken, (req, res) => {
    try {
        const db = readDb();
        const initialLength = db.todos.length;
        db.todos = db.todos.filter(t => !(t._id === req.params.id && t.userId === req.user._id));

        if (db.todos.length === initialLength) return res.status(404).json({ message: 'Todo not found' });

        writeDb(db);
        res.json({ message: 'Todo deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
