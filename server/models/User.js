const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, min: 3, max: 20 },
    email: { type: String, required: true, unique: true, max: 50 },
    passwordHash: { type: String, required: true, min: 6 },
    avatar: { type: String, default: "" },
    settings: {
        theme: { type: String, default: 'dark' },
        customColor: { type: String, default: '#3b82f6' },
        widgetColor: { type: String, default: 'rgba(255, 255, 255, 0.05)' },
        finnhubKey: { type: String, default: '' }
    },
    createdAt: { type: Date, default: Date.now }
});

// Transform _id to id
UserSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
    }
});

module.exports = mongoose.model('User', UserSchema);
