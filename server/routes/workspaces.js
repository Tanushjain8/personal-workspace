const router = require('express').Router();
const Workspace = require('../models/Workspace');
const verifyToken = require('../middleware/auth');

module.exports = (io) => {
    // Get User's Workspaces
    router.get('/', verifyToken, async (req, res) => {
        try {
            const userId = req.user._id;
            // Find workspaces where members array contains userId
            const workspaces = await Workspace.find({ members: userId });

            // Transform _id to id
            const formattedWorkspaces = workspaces.map(w => {
                const obj = w.toObject();
                obj.id = w._id;
                return obj;
            });

            res.json(formattedWorkspaces);
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    });

    // Create Workspace (DM)
    router.post('/', verifyToken, async (req, res) => {
        try {
            const { name, type, members } = req.body;
            const userId = req.user._id;

            // Ensure creator is in members
            if (!members.includes(userId)) members.push(userId);

            // Check if DM already exists
            if (type === 'dm') {
                const existingWorkspace = await Workspace.findOne({
                    type: 'dm',
                    members: { $all: members, $size: members.length }
                });
                if (existingWorkspace) {
                    const obj = existingWorkspace.toObject();
                    obj.id = existingWorkspace._id;
                    return res.json(obj);
                }
            }

            const newWorkspace = new Workspace({
                name,
                type,
                members,
                avatar: type === 'dm' ? `https://placehold.co/80x80/7C3AED/FFF?text=${name.charAt(0).toUpperCase()}` : undefined
            });

            const savedWorkspace = await newWorkspace.save();
            const workspaceObj = savedWorkspace.toObject();
            workspaceObj.id = savedWorkspace._id;

            // Notify members
            members.forEach(memberId => {
                if (memberId !== userId) {
                    io.to(memberId).emit('new_workspace', workspaceObj);
                }
            });

            res.json(workspaceObj);
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    });

    return router;
};
