const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    workspaceId: { type: String, required: true },
    senderId: { type: String, required: true },
    senderName: { type: String, required: true },
    text: { type: String },
    type: { type: String, default: 'text' },
    time: { type: String },
    url: { type: String },
    fileName: { type: String },
    fileSize: { type: Number },
    reactions: { type: Map, of: [String], default: {} }, // Map of emoji -> array of userIds
    isStarred: { type: Boolean, default: false },
    replyTo: { type: Object }, // Simplified for now
    replyCount: { type: Number, default: 0 },
    deletedFor: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now }
});

// Transform _id to id
MessageSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
    }
});

module.exports = mongoose.model('Message', MessageSchema);
