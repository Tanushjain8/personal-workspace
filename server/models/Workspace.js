const mongoose = require('mongoose');

const WorkspaceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, enum: ['dm', 'group'], required: true },
    members: [{ type: String, required: true }], // Storing user IDs as strings to match current logic
    avatar: { type: String },
    unreadCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Workspace', WorkspaceSchema);
