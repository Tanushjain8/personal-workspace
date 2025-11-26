const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const verifyToken = require('../middleware/auth');

// Register
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if user exists
        const emailExist = await User.findOne({ email });
        if (emailExist) return res.status(400).json({ message: 'Email already exists' });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const newUser = new User({
            username,
            email,
            passwordHash: hashedPassword
        });

        const savedUser = await newUser.save();
        res.json({ user: savedUser.id });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check user
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Email is not found' });

        // Check password
        const validPass = await bcrypt.compare(password, user.passwordHash);
        if (!validPass) return res.status(400).json({ message: 'Invalid password' });

        // Create token
        const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET);
        res.header('auth-token', token).json({ token, user: { id: user._id, username: user.username, email: user.email, settings: user.settings } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get User Data
router.get('/me', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const { passwordHash, ...userData } = user.toObject();
        // Ensure ID is returned as 'id'
        userData.id = user._id;
        res.json(userData);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get All Users (for search)
router.get('/users', verifyToken, async (req, res) => {
    try {
        const users = await User.find({ _id: { $ne: req.user._id } });
        const formattedUsers = users.map(u => ({
            id: u._id,
            name: u.username,
            email: u.email,
            avatar: u.avatar || `https://placehold.co/80x80/7C3AED/FFF?text=${u.username.charAt(0).toUpperCase()}`
        }));
        res.json(formattedUsers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
