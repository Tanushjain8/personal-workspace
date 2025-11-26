const router = require('express').Router();
const Message = require('../models/Message');
const Workspace = require('../models/Workspace');
const verifyToken = require('../middleware/auth');

// Get Messages
router.get('/', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        console.log(`[GET /api/messages] Fetching for user: ${userId}`);

        // Get user's workspaces
        const userWorkspaces = await Workspace.find({ members: userId });
        const workspaceIds = userWorkspaces.map(w => w._id.toString());

        // Filter messages for these workspaces and exclude those deleted for the user
        const query = {
            workspaceId: { $in: workspaceIds },
            deletedFor: { $ne: userId }
        };
        console.log(`[GET /api/messages] Query:`, JSON.stringify(query));

        const messages = await Message.find(query).sort({ createdAt: 1 });
        console.log(`[GET /api/messages] Found ${messages.length} messages`);

        const formattedMessages = messages.map(m => {
            const obj = m.toObject();
            obj.id = m._id;
            return obj;
        });

        res.json(formattedMessages);
    } catch (err) {
        console.error(`[GET /api/messages] Error:`, err);
        res.status(500).json({ message: err.message });
    }
});

// Delete Message (Delete for me)
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const messageId = req.params.id;
        console.log(`[DELETE /api/messages/${messageId}] User: ${userId}`);

        const updatedMessage = await Message.findByIdAndUpdate(messageId, {
            $addToSet: { deletedFor: userId }
        }, { new: true });

        if (!updatedMessage) {
            console.log(`[DELETE] Message not found: ${messageId}`);
            return res.status(404).json({ message: 'Message not found' });
        }

        console.log(`[DELETE] Updated deletedFor:`, updatedMessage.deletedFor);

        res.json({ success: true });
    } catch (err) {
        console.error(`[DELETE] Error:`, err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
