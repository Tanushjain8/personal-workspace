const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const Message = require('./models/Message');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log('MongoDB Connection Error:', err));

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: ["http://localhost:5173", "http://localhost:5174"], // Allow both ports
        methods: ["GET", "POST"]
    }
});

// Socket.io Logic
io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.id}`);

    const userId = socket.handshake.query.userId;
    if (userId) {
        socket.join(userId);
        console.log(`User ${userId} connected and joined personal room.`);
    }

    socket.on('join_room', (data) => {
        socket.join(data);
        console.log(`User with ID: ${socket.id} joined room: ${data}`);
    });

    socket.on('send_message', async (data) => {
        // Save message to DB
        try {
            const newMessage = new Message({
                workspaceId: data.workspaceId,
                senderId: data.senderId,
                senderName: data.senderName,
                text: data.text,
                type: data.type,
                time: data.time,
                url: data.url,
                fileName: data.fileName,
                fileSize: data.fileSize,
                reactions: data.reactions,
                isStarred: data.isStarred,
                replyTo: data.replyTo,
                replyCount: data.replyCount
            });
            const savedMessage = await newMessage.save();

            // Broadcast to room with the saved ID
            const messageToSend = savedMessage.toObject();
            messageToSend.id = savedMessage._id;

            // Send confirmation to sender so they can update their temp ID
            socket.emit('message_sent', { tempId: data.id, message: messageToSend });

            // Broadcast to others in the room
            socket.to(data.workspaceId).emit('receive_message', messageToSend);
        } catch (err) {
            console.error("Error saving message:", err);
        }
    });

    socket.on('disconnect', () => {
        console.log('User Disconnected', socket.id);
    });

    // --- WebRTC Signaling ---
    socket.on("call_user", (data) => {
        console.log(`[Signaling] call_user from ${data.from} to ${data.userToCall}`);
        // data: { userToCall, signalData, from, name, isVideo }
        io.to(data.userToCall).emit("call_user", { signal: data.signalData, from: data.from, name: data.name, isVideo: data.isVideo });
    });

    socket.on("answer_call", (data) => {
        console.log(`[Signaling] answer_call to ${data.to}`);
        // data: { to, signal }
        io.to(data.to).emit("call_accepted", data.signal);
    });

    socket.on("ice_candidate", (data) => {
        // data: { to, candidate }
        io.to(data.to).emit("ice_candidate", data.candidate);
    });

    socket.on("end_call", (data) => {
        // data: { to }
        io.to(data.to).emit("end_call");
    });
});

// Basic Route
app.get('/', (req, res) => {
    res.send('Visionary Dashboard API is running (MongoDB Mode)');
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/todos', require('./routes/todos'));
app.use('/api/stocks', require('./routes/stocks'));
app.use('/api/workspaces', require('./routes/workspaces')(io));
app.use('/api/messages', require('./routes/messages'));

// Start Server
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
