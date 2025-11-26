import React, { useState, useEffect, useRef } from 'react';
import AuthPage from './pages/AuthPage';
import VisionaryDashboard from './pages/VisionaryDashboard';
import WorkspaceSidebar from './components/layout/WorkspaceSidebar';
import { Loader2 } from 'lucide-react';
import { getCurrentTime } from './utils/helpers';
import { NewMessageModal, ProfileModal, FileUploadModal, GlobalSearchModal, StarredMessagesModal, ThreadModal } from './components/modals/ModalComponents';
import CallModal from './components/modals/CallModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { io } from 'socket.io-client';

const AppContent = () => {
    const { user, loading, logout } = useAuth();
    const [theme, setTheme] = useState('dark');
    const [customColor, setCustomColor] = useState('#3b82f6');
    const [widgetColor, setWidgetColor] = useState('rgba(255, 255, 255, 0.05)');
    const [finnhubKey, setFinnhubKey] = useState(localStorage.getItem('finnhubKey') || 'd4jdlrhr01queuamm920d4jdlrhr01queuamm92g');

    // Data State
    const [contactDetails, setContactDetails] = useState(null);
    const [workspaces, setWorkspaces] = useState([]);
    const [allMessages, setAllMessages] = useState({});
    const [allTodos, setAllTodos] = useState({});
    const [allFiles, setAllFiles] = useState({});
    const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [socket, setSocket] = useState(null);

    // Modal State
    const [isNewMessageModalOpen, setIsNewMessageModalOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
    const [isStarredModalOpen, setIsStarredModalOpen] = useState(false);
    const [isThreadModalOpen, setIsThreadModalOpen] = useState(false);

    // Interaction State
    const [typingIndicators, setTypingIndicators] = useState({});
    const [focusedWidget, setFocusedWidget] = useState(null);
    const [replyingToMessage, setReplyingToMessage] = useState(null);
    const [selectedMessages, setSelectedMessages] = useState([]);
    const [activeThreadId, setActiveThreadId] = useState(null);

    // Call State
    const [stream, setStream] = useState(null);
    const [call, setCall] = useState({});
    const [callAccepted, setCallAccepted] = useState(false);
    const [callEnded, setCallEnded] = useState(false);
    const [callType, setCallType] = useState('video');
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);

    const myVideo = useRef();
    const userVideo = useRef();
    const connectionRef = useRef();

    // Apply Theme and Color
    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove(theme === 'dark' ? 'light' : 'dark');
        root.classList.add(theme);
        root.style.setProperty('--primary-color', customColor);
        root.style.setProperty('--widget-bg-color', widgetColor);
    }, [theme, customColor, widgetColor]);

    // Initialize Socket and Load Data
    useEffect(() => {
        if (user) {
            setIsLoading(true);

            // Connect Socket
            const newSocket = io('http://localhost:5000', {
                query: { userId: user.id }
            });
            setSocket(newSocket);

            newSocket.on('receive_message', (data) => {
                setAllMessages(prev => {
                    const workspaceMsgs = prev[data.workspaceId] || [];
                    // Avoid duplicates
                    if (workspaceMsgs.some(m => m.id === data.id)) return prev;
                    return { ...prev, [data.workspaceId]: [...workspaceMsgs, data] };
                });
            });

            newSocket.on('new_workspace', (workspace) => {
                setWorkspaces(prev => {
                    if (prev.some(w => w.id === workspace.id)) return prev;
                    return [...prev, workspace];
                });
                setAllMessages(prev => ({ ...prev, [workspace.id]: [] }));
                newSocket.emit('join_room', workspace.id);
            });

            newSocket.on('message_sent', ({ tempId, message }) => {
                setAllMessages(prev => {
                    const workspaceMsgs = prev[message.workspaceId] || [];
                    return {
                        ...prev,
                        [message.workspaceId]: workspaceMsgs.map(m => m.id === tempId ? message : m)
                    };
                });
            });

            setTimeout(async () => {
                // Default User
                const currentUser = { "name": user.username, "avatar": user.avatar || "https://placehold.co/80x80/7C3AED/FFF?text=YOU", "email": user.email, "title": "User" };

                let contacts = { "you": currentUser };

                try {
                    const token = localStorage.getItem('auth-token');
                    if (token) {
                        const res = await fetch('/api/auth/users', {
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                        if (res.ok) {
                            const users = await res.json();
                            users.forEach(u => {
                                contacts[u.id] = { ...u, title: 'User' };
                            });
                        }
                    }
                } catch (err) {
                    console.error("Failed to fetch users", err);
                }

                setContactDetails(contacts);

                // Default Workspace
                const defaultWorkspace = { "id": "w1", "name": "General", "type": "group", "avatar": "https://placehold.co/48x48/60A5FA/FFF?text=G", "members": [], "unreadCount": 0 };

                // Fetch User Workspaces
                try {
                    const res = await fetch('/api/workspaces', {
                        headers: { 'Authorization': `Bearer ${localStorage.getItem('auth-token')}` }
                    });
                    const userWorkspaces = await res.json();

                    // Merge default and user workspaces
                    const uniqueWorkspaces = [defaultWorkspace, ...userWorkspaces].filter((w, index, self) =>
                        index === self.findIndex((t) => (
                            t.id === w.id
                        ))
                    );

                    setWorkspaces(uniqueWorkspaces);

                    // Initialize messages for all workspaces
                    const initialMessages = { "w1": [] };
                    uniqueWorkspaces.forEach(w => {
                        initialMessages[w.id] = [];
                        newSocket.emit('join_room', w.id);
                    });

                    // Fetch Messages History
                    try {
                        const msgRes = await fetch('/api/messages', {
                            headers: { 'Authorization': `Bearer ${localStorage.getItem('auth-token')}` }
                        });
                        if (msgRes.ok) {
                            const messages = await msgRes.json();
                            messages.forEach(msg => {
                                if (initialMessages[msg.workspaceId]) {
                                    initialMessages[msg.workspaceId].push(msg);
                                } else {
                                    // Handle case where workspace might not be in list yet (shouldn't happen if logic is correct)
                                    initialMessages[msg.workspaceId] = [msg];
                                }
                            });
                        }
                    } catch (e) { console.error("Failed to fetch messages", e); }

                    setAllMessages(initialMessages);

                } catch (err) {
                    console.error("Failed to fetch workspaces", err);
                    setWorkspaces([defaultWorkspace]);
                    setAllMessages({ "w1": [] });
                    newSocket.emit('join_room', "w1");
                }

                setAllTodos({ "w1": [] });
                setAllFiles({ "w1": [] });
                setActiveWorkspaceId("w1");
                setIsLoading(false);
            }, 1000);

            return () => newSocket.close();
        }
    }, [user]);

    // --- Handlers ---

    const handleSelectWorkspace = (id) => {
        setActiveWorkspaceId(id);
        setWorkspaces(prev => prev.map(w => w.id === id ? { ...w, unreadCount: 0 } : w));
        setFocusedWidget(null);
        setSelectedMessages([]);
        setReplyingToMessage(null);
        if (socket) socket.emit('join_room', id);
    };

    const handleSendMessage = (content, type, metadata = {}) => {
        if (!activeWorkspaceId) return;

        // Determine if we are replying to a thread or the main chat
        const targetThreadId = isThreadModalOpen ? activeThreadId : (replyingToMessage?.threadId || replyingToMessage?.id);

        const newMessage = {
            id: `m${Date.now()}`,
            workspaceId: activeWorkspaceId,
            senderName: user.username || 'You',
            senderId: user.id,
            time: getCurrentTime(),
            type,
            text: type === 'text' ? content : null,
            url: type === 'image' ? content : null,
            reactions: {},
            isStarred: false,
            replyCount: 0,
            threadId: targetThreadId || null,
            replyTo: replyingToMessage ? {
                id: replyingToMessage.id,
                senderName: replyingToMessage.senderName,
                text: replyingToMessage.text || replyingToMessage.fileName
            } : null,
            ...metadata
        };

        // Optimistic Update
        setAllMessages(prev => {
            const workspaceMsgs = prev[activeWorkspaceId] || [];
            if (targetThreadId) {
                const updatedMsgs = workspaceMsgs.map(msg =>
                    msg.id === targetThreadId ? { ...msg, replyCount: (msg.replyCount || 0) + 1 } : msg
                );
                return { ...prev, [activeWorkspaceId]: [...updatedMsgs, newMessage] };
            }
            return { ...prev, [activeWorkspaceId]: [...workspaceMsgs, newMessage] };
        });

        // Send to Server
        if (socket) {
            socket.emit('send_message', newMessage);
        }

        setReplyingToMessage(null);
    };

    const handleStartNewChat = async (email) => {
        const normalizedEmail = email.trim().toLowerCase();

        const contactId = Object.keys(contactDetails).find(id =>
            contactDetails[id].email && contactDetails[id].email.toLowerCase() === normalizedEmail
        );

        if (!contactId || contactId === 'you') {
            console.log("User not found in contacts.");
            return false;
        }

        // Check if DM already exists in state
        const existing = workspaces.find(w => w.type === 'dm' && w.members.includes(contactId));
        if (existing) { handleSelectWorkspace(existing.id); setIsNewMessageModalOpen(false); return true; }

        // Create new DM via API
        try {
            const res = await fetch('/api/workspaces', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('auth-token')}`
                },
                body: JSON.stringify({
                    name: contactDetails[contactId].name,
                    type: 'dm',
                    avatar: contactDetails[contactId].avatar,
                    members: [user.id, contactId] // Include both users
                })
            });
            const newW = await res.json();

            // State update will happen via socket 'new_workspace' event for consistency, 
            // but we can also add it here immediately for better UX
            setWorkspaces(prev => [...prev, newW]);
            setAllMessages(prev => ({ ...prev, [newW.id]: [] }));
            setAllTodos(prev => ({ ...prev, [newW.id]: [] }));
            setAllFiles(prev => ({ ...prev, [newW.id]: [] }));
            setActiveWorkspaceId(newW.id);
            if (socket) socket.emit('join_room', newW.id);
            setIsNewMessageModalOpen(false);
            return true;
        } catch (err) {
            console.error("Failed to create workspace", err);
            return false;
        }
    };
    const handlePinMessage = (message) => {
        const newPin = {
            id: `pin-${Date.now()}`,
            // If text, use truncated text as name. If file, use filename.
            name: message.type === 'text' ? (message.text.substring(0, 25) + (message.text.length > 25 ? '...' : '')) : (message.fileName || 'Pinned Media'),
            type: 'note', // We mark it as a note to show a specific icon
            size: message.senderName // Use the 'size' field to store who sent it
        };

        setAllFiles(prev => ({
            ...prev,
            [activeWorkspaceId]: [...(prev[activeWorkspaceId] || []), newPin]
        }));
    };

    // --- WebRTC Handlers ---

    useEffect(() => {
        if (socket) {
            socket.on("call_user", ({ from, name: callerName, signal, isVideo }) => {
                console.log("[App] Incoming call from:", from, "Name:", callerName, "Video:", isVideo);
                setCall({ isReceivingCall: true, from, name: callerName, signal, isVideo });
                setCallType(isVideo ? 'video' : 'voice');
            });

            socket.on("call_accepted", (signal) => {
                console.log("[App] Call accepted");
                setCallAccepted(true);
                connectionRef.current.setRemoteDescription(new RTCSessionDescription(signal));
            });

            socket.on("ice_candidate", (candidate) => {
                connectionRef.current?.addIceCandidate(new RTCIceCandidate(candidate));
            });

            socket.on("end_call", () => {
                console.log("[App] Call ended by remote");
                leaveCall();
            });
        }
    }, [socket]);

    const setupPeerConnection = async (isInitiator, remoteUserId, isVideoCall) => {
        console.log("[App] Setting up peer connection. Initiator:", isInitiator, "Video:", isVideoCall);
        const peer = new RTCPeerConnection({
            iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
        });

        // Add local tracks
        try {
            const constraints = { video: isVideoCall, audio: true };
            const currentStream = await navigator.mediaDevices.getUserMedia(constraints);
            setStream(currentStream);
            if (myVideo.current) myVideo.current.srcObject = currentStream;

            currentStream.getTracks().forEach(track => peer.addTrack(track, currentStream));
        } catch (err) {
            console.error("[App] Error accessing media devices:", err);
            return null;
        }

        // Handle remote stream
        peer.ontrack = (event) => {
            console.log("[App] Received remote track");
            if (userVideo.current) userVideo.current.srcObject = event.streams[0];
        };

        // Handle ICE candidates
        peer.onicecandidate = (event) => {
            if (event.candidate) {
                socket.emit("ice_candidate", { to: remoteUserId, candidate: event.candidate });
            }
        };

        connectionRef.current = peer;
        return peer;
    };

    const callUser = async (id, type) => {
        console.log("[App] Calling user:", id, "Type:", type);
        setCallType(type);
        setIsVideoOff(type === 'voice');

        const isVideo = type === 'video';
        const peer = await setupPeerConnection(true, id, isVideo);
        if (!peer) return;

        // Create Offer
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);

        socket.emit("call_user", {
            userToCall: id,
            signalData: offer,
            from: user.id,
            name: user.username,
            isVideo: isVideo
        });

        // Log the call in chat
        handleSendMessage(isVideo ? 'Video Call' : 'Voice Call', 'call');
    };

    const answerCall = async () => {
        console.log("[App] Answering call from:", call.from);
        setCallAccepted(true);
        const isVideo = call.isVideo;
        const peer = await setupPeerConnection(false, call.from, isVideo);
        if (!peer) return;

        await peer.setRemoteDescription(new RTCSessionDescription(call.signal));
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);

        socket.emit("answer_call", { signal: answer, to: call.from });
    };

    const leaveCall = () => {
        setCallEnded(true);
        if (connectionRef.current) connectionRef.current.close();
        if (stream) stream.getTracks().forEach(track => track.stop());
        setStream(null);
        setCallAccepted(false);
        setCall({});
        setCallType('video'); // Reset default
        setIsMuted(false);
        setIsVideoOff(false);
    };

    // Better leaveCall that doesn't reload
    const endCall = () => {
        const otherUserId = call.from || (activeWorkspaceId && workspaces.find(w => w.id === activeWorkspaceId)?.members.find(m => m !== user.id));
        if (otherUserId) socket.emit("end_call", { to: otherUserId });
        leaveCall();
    };

    const toggleMute = () => {
        if (stream) {
            stream.getAudioTracks()[0].enabled = !stream.getAudioTracks()[0].enabled;
            setIsMuted(!stream.getAudioTracks()[0].enabled);
        }
    };

    const toggleVideo = () => {
        if (stream) {
            stream.getVideoTracks()[0].enabled = !stream.getVideoTracks()[0].enabled;
            setIsVideoOff(!stream.getVideoTracks()[0].enabled);
        }
    };

    // --- Auxiliary Handlers ---
    const handleAddReaction = (msgId, emoji) => {
        setAllMessages(prev => {
            const msgs = prev[activeWorkspaceId].map(msg => {
                if (msg.id !== msgId) return msg;
                const reactions = { ...msg.reactions };
                const users = reactions[emoji] || [];
                if (users.includes('You')) reactions[emoji] = users.filter(u => u !== 'You');
                else reactions[emoji] = [...users, 'You'];
                if (reactions[emoji].length === 0) delete reactions[emoji];
                return { ...msg, reactions };
            });
            return { ...prev, [activeWorkspaceId]: msgs };
        });
    };

    const handleDeleteMessage = async (ids, type) => {
        const idArray = Array.isArray(ids) ? ids : [ids];

        // Optimistic Update
        setAllMessages(prev => ({
            ...prev,
            [activeWorkspaceId]: prev[activeWorkspaceId].filter(m => !idArray.includes(m.id))
        }));
        setSelectedMessages([]);

        // API Call
        try {
            const token = localStorage.getItem('auth-token');
            await Promise.all(idArray.map(id =>
                fetch(`/api/messages/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ));
        } catch (err) {
            console.error("Failed to delete messages", err);
            // Optionally revert state here if needed, but for "delete for me" it's less critical
        }
    };

    const handleStarMessage = (ids) => {
        const idArray = Array.isArray(ids) ? ids : [ids];
        setAllMessages(prev => {
            const newMap = { ...prev };
            Object.keys(newMap).forEach(wid => {
                newMap[wid] = newMap[wid].map(m => idArray.includes(m.id) ? { ...m, isStarred: !m.isStarred } : m);
            });
            return newMap;
        });
        setSelectedMessages([]);
    };

    const handleSendFile = (file, caption, preview) => {
        const type = file.type.startsWith('image/') ? 'image' : (file.type.startsWith('video/') ? 'video' : 'file');
        handleSendMessage(preview, type, { text: caption, fileName: file.name, fileSize: file.size });
        setIsUploadModalOpen(false);
    };

    // --- Derived Data for Modals ---
    const allStarred = Object.keys(allMessages).flatMap(wid => {
        const w = workspaces.find(wk => wk.id === wid);
        return w ? allMessages[wid].filter(m => m.isStarred).map(m => ({ ...m, workspaceName: w.name, workspaceId: wid })) : [];
    });

    const threadMessages = activeThreadId ? [
        allMessages[activeWorkspaceId]?.find(m => m.id === activeThreadId),
        ...(allMessages[activeWorkspaceId]?.filter(m => m.threadId === activeThreadId) || [])
    ].filter(Boolean) : [];

    if (!user) {
        return <AuthPage />;
    }

    if (isLoading || !contactDetails) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-gray-950">
                <div className="text-center">
                    <Loader2 size={48} className="animate-spin text-blue-500 mx-auto mb-4" />
                    <p className="text-gray-400 animate-pulse">Loading Workspace...</p>
                </div>
            </div>
        );
    }

    const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId);

    return (
        <div className="flex h-screen w-full bg-gray-950 text-white overflow-hidden font-sans selection:bg-blue-500/30">
            <WorkspaceSidebar
                workspaces={workspaces}
                activeWorkspaceId={activeWorkspaceId}
                currentUser={contactDetails['you']}
                onSelectWorkspace={handleSelectWorkspace}
                onLogout={logout}
                onNewMessage={() => setIsNewMessageModalOpen(true)}
                onProfileClick={() => setIsProfileModalOpen(true)}
                onOpenSearch={() => setIsSearchModalOpen(true)}
                onOpenStarred={() => setIsStarredModalOpen(true)}
            />

            {activeWorkspace && (
                <VisionaryDashboard
                    workspace={activeWorkspace}
                    messages={allMessages[activeWorkspaceId]?.filter(m => !m.threadId) || []}
                    todos={allTodos[activeWorkspaceId] || []}
                    files={allFiles[activeWorkspaceId] || []}
                    onSendMessage={handleSendMessage}
                    onAddReaction={handleAddReaction}
                    onDeleteMessage={handleDeleteMessage}
                    onOpenUploadModal={() => setIsUploadModalOpen(true)}
                    theme={theme} setTheme={setTheme}
                    customColor={customColor} setCustomColor={setCustomColor}
                    widgetColor={widgetColor} setWidgetColor={setWidgetColor}
                    finnhubKey={finnhubKey} setFinnhubKey={setFinnhubKey}
                    contactDetails={contactDetails}
                    focusedWidget={focusedWidget} setFocusedWidget={setFocusedWidget}
                    currentUser={user}
                    selectedMessages={selectedMessages}
                    onSelectMessage={(id) => setSelectedMessages(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])}
                    onClearSelection={() => setSelectedMessages([])}
                    replyingToMessage={replyingToMessage}
                    onReplyToMessage={setReplyingToMessage}
                    onCancelReply={() => setReplyingToMessage(null)}
                    onStarMessage={handleStarMessage}
                    onReplyPrivately={(msg) => handleStartNewChat(contactDetails[Object.keys(contactDetails).find(k => contactDetails[k].name === msg.senderName)]?.email)}
                    onShareMessage={(msg) => console.log("Sharing", msg)}
                    onOpenThread={(id) => { setActiveThreadId(id); setIsThreadModalOpen(true); }}
                    typingIndicator={typingIndicators[activeWorkspaceId]}
                    onToggleTodo={(id) => setAllTodos(prev => ({ ...prev, [activeWorkspaceId]: prev[activeWorkspaceId].map(t => t.id === id ? { ...t, completed: !t.completed } : t) }))}
                    onAddTodo={(text) => setAllTodos(prev => ({ ...prev, [activeWorkspaceId]: [...prev[activeWorkspaceId], { id: Date.now(), text, completed: false }] }))}
                    onVoiceCall={() => {
                        if (activeWorkspace.type === 'dm') {
                            const otherId = activeWorkspace.members.find(m => m !== user.id);
                            if (otherId) callUser(otherId, 'voice');
                        }
                    }}
                    onVideoCall={() => {
                        if (activeWorkspace.type === 'dm') {
                            const otherId = activeWorkspace.members.find(m => m !== user.id);
                            if (otherId) callUser(otherId, 'video');
                        }
                    }}
                />
            )}

            {/* Incoming Call Notification */}
            {call.isReceivingCall && !callAccepted && (
                <div className="fixed top-10 right-10 z-50 bg-gray-900 border border-blue-500 p-6 rounded-xl shadow-2xl animate-bounce-in">
                    <h3 className="text-xl font-bold text-white mb-2">{call.name} is calling...</h3>
                    <p className="text-gray-400 mb-4">{call.isVideo ? 'Video Call' : 'Voice Call'}</p>
                    <div className="flex space-x-4">
                        <button onClick={answerCall} className="px-6 py-2 bg-green-500 text-white rounded-full font-bold hover:bg-green-600">Answer</button>
                        <button onClick={() => { setCall({}); }} className="px-6 py-2 bg-red-500 text-white rounded-full font-bold hover:bg-red-600">Decline</button>
                    </div>
                </div>
            )}

            {/* Active Call Modal */}
            {(stream || callAccepted) && (
                <CallModal
                    stream={stream}
                    myVideo={myVideo}
                    userVideo={userVideo}
                    callAccepted={callAccepted}
                    callEnded={callEnded}
                    userName={call.name || "User"}
                    callType={callType}
                    onEndCall={endCall}
                    isMuted={isMuted}
                    toggleMute={toggleMute}
                    isVideoOff={isVideoOff}
                    toggleVideo={toggleVideo}
                />
            )}

            {/* Modals */}
            {isNewMessageModalOpen && <NewMessageModal onStartChat={handleStartNewChat} onClose={() => setIsNewMessageModalOpen(false)} />}
            {isProfileModalOpen && <ProfileModal user={contactDetails['you']} onClose={() => setIsProfileModalOpen(false)} onSave={(name) => { setContactDetails(prev => ({ ...prev, you: { ...prev.you, name } })); setIsProfileModalOpen(false); }} />}
            {isUploadModalOpen && <FileUploadModal onClose={() => setIsUploadModalOpen(false)} onSend={handleSendFile} />}
            {isSearchModalOpen && <GlobalSearchModal onClose={() => setIsSearchModalOpen(false)} allMessages={allMessages} workspaces={workspaces} onSelectWorkspace={handleSelectWorkspace} />}
            {isStarredModalOpen && <StarredMessagesModal onClose={() => setIsStarredModalOpen(false)} starredMessages={allStarred} onSelectWorkspace={handleSelectWorkspace} contactDetails={contactDetails} />}
            {isThreadModalOpen && <ThreadModal onClose={() => setIsThreadModalOpen(false)} threadMessages={threadMessages} onSendMessage={handleSendMessage} onAddReaction={handleAddReaction} onDeleteMessage={handleDeleteMessage} contactDetails={contactDetails} selectedMessages={selectedMessages} workspaceType={activeWorkspace.type} typingIndicator={typingIndicators[activeThreadId]} onReplyToMessage={setReplyingToMessage} onStarMessage={handleStarMessage} onSelectMessage={() => { }} onReplyPrivately={() => { }} onShareMessage={() => { }} />}
        </div>
    );

};

const App = () => (
    <AuthProvider>
        <AppContent />
    </AuthProvider>
);

export default App;