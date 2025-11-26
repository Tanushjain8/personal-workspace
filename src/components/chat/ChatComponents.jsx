import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import {
    CornerUpLeft, MoreVertical, Star, Trash2, CheckSquare,
    Copy, Share, Pin, Forward, Video, FileText,
    SendHorizontal, X, Plus, Smile, AlignLeft, Phone
} from 'lucide-react';
import CustomScrollbar from '../ui/CustomScrollbar';

// --- Helper Components ---
const ReactionPicker = ({ onSelectEmoji, onClose, className = '' }) => {
    const pickerRef = useRef(null);
    useEffect(() => {
        const handleClick = (e) => { if (pickerRef.current && !pickerRef.current.contains(e.target)) onClose(); };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [onClose]);
    return (
        <div ref={pickerRef} className={`absolute bottom-full mb-2 bg-gray-700 rounded-lg shadow-xl p-2 flex space-x-1 border border-gray-500 ${className}`}>
            {['👍', '❤️', '😂', '😮', '😢', '🙏'].map(e => (
                <button key={e} onClick={() => onSelectEmoji(e)} className="p-2 text-2xl hover:bg-gray-600 rounded">{e}</button>
            ))}
        </div>
    );
};

// --- SMART CONTEXT MENU ---
const MessageContextMenu = ({ parentRef, message, isYou, onClose, onDeleteMessage, onReplyToMessage, onStarMessage, onSelectMessage, onShareMessage, onAddReaction }) => {
    const menuRef = useRef(null);
    const [menuStyle, setMenuStyle] = useState({ opacity: 0 });

    useLayoutEffect(() => {
        if (parentRef.current) {
            const rect = parentRef.current.getBoundingClientRect();
            const screenHeight = window.innerHeight;
            const spaceBelow = screenHeight - rect.bottom;
            const menuHeight = 300; // Approx max height

            let style = {
                position: 'fixed',
                zIndex: 9999,
                opacity: 1,
                minWidth: '14rem' // w-56
            };

            if (spaceBelow < menuHeight) {
                // Show above
                style.top = Math.max(10, rect.top - menuHeight) + 'px';
                style.bottom = 'auto';
            } else {
                // Show below
                style.top = (rect.bottom + 5) + 'px';
                style.bottom = 'auto';
            }

            if (isYou) {
                style.left = 'auto';
                style.right = (window.innerWidth - rect.right) + 'px';
            } else {
                style.left = rect.left + 'px';
                style.right = 'auto';
            }

            setMenuStyle(style);
        }
    }, [parentRef, isYou]);

    useEffect(() => {
        const handleClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target) && parentRef.current && !parentRef.current.contains(e.target)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [onClose, parentRef]);

    // --- Handlers for "Not Working" Buttons ---
    const handleCopy = () => {
        if (message.text) { navigator.clipboard.writeText(message.text); alert("Copied to clipboard!"); }
        onClose();
    };

    const handleForward = () => {
        alert(`Forwarding message: "${message.text || 'Attachment'}"`);
        onClose();
    };

    const handlePin = () => {
        alert("Message Pinned!");
        onClose();
    };

    return createPortal(
        <div
            ref={menuRef}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col transition-opacity duration-100"
            style={menuStyle}
        >
            <div className="flex flex-col py-1 max-h-80 overflow-y-auto custom-scrollbar">
                <MenuItem icon={CornerUpLeft} label="Reply" onClick={() => { onReplyToMessage(message); onClose(); }} />
                <MenuItem icon={Copy} label="Copy" onClick={handleCopy} />
                <MenuItem icon={Forward} label="Forward" onClick={handleForward} />
                <MenuItem icon={Star} label={message.isStarred ? "Unstar" : "Star"} onClick={() => { onStarMessage(message.id); onClose(); }} />
                <MenuItem icon={Pin} label="Pin" onClick={handlePin} />
                <MenuItem icon={Trash2} label="Delete for me" onClick={() => { onDeleteMessage(message.id, 'me'); onClose(); }} danger />
                <div className="my-1 border-b border-gray-200 dark:border-gray-700"></div>
                <MenuItem icon={CheckSquare} label="Select" onClick={() => { onSelectMessage(message.id); onClose(); }} />
                <MenuItem icon={Share} label="Share" onClick={() => { onShareMessage(message); onClose(); }} />
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/50 p-2 flex justify-between items-center border-t border-gray-200 dark:border-gray-700">
                {['👍', '❤️', '😂', '😮', '😢', '🙏'].map(emoji => (
                    <button
                        key={emoji}
                        onClick={() => { onAddReaction(message.id, emoji); onClose(); }}
                        className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors text-lg leading-none"
                    >
                        {emoji}
                    </button>
                ))}
                <button className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400">
                    <Plus size={16} />
                </button>
            </div>
        </div>,
        document.body
    );
};

const MenuItem = ({ icon: Icon, label, onClick, danger }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center px-4 py-2.5 text-sm transition-colors
            ${danger
                ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
    >
        <Icon size={16} className="mr-3" />
        {label}
    </button>
);

// --- Message Item ---
export const MessageItem = ({ message, isGrouped, onAddReaction, onDeleteMessage, contactDetails, onReplyToMessage, onStarMessage, onSelectMessage, onReplyPrivately, onShareMessage, isSelected, workspaceType, onOpenThread, isSelectionMode, currentUser }) => {
    const { id, type, text, time, senderName, avatar, url, reactions, fileName, fileSize, isStarred, replyTo, replyCount, senderId } = message;
    const [isHovered, setIsHovered] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const toolboxRef = useRef(null);
    const isYou = currentUser ? (senderId === currentUser.id) : (senderName === 'You');

    const formatFileSize = (bytes) => {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / 1048576).toFixed(1)} MB`;
    };

    return (
        <div className={`flex relative group message-animate-in ${isYou ? 'justify-end' : ''} ${isGrouped ? 'mt-1' : 'mt-4'} ${isSelected ? (isYou ? 'bg-blue-900/50' : 'bg-gray-800/50') : ''}`} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => { setIsHovered(false); setIsMenuOpen(false); }} onClick={() => isSelectionMode && onSelectMessage(id)}>
            <div className="w-10 h-10 mr-3 flex-shrink-0">{!isYou && !isGrouped && <img src={avatar} alt={senderName} className="w-10 h-10 rounded-full" />}</div>

            <div className={`flex items-start ${isYou ? 'flex-row-reverse' : 'flex-row'}`}>

                {/* Message Bubble */}
                <div className={`${isYou ? 'text-right' : ''} relative`}>
                    {isStarred && <Star size={12} className="absolute -top-1 -left-1 text-yellow-400 fill-yellow-400 z-10" />}
                    {replyTo && <div className="pl-2 border-l-2 border-gray-500 mb-1 text-xs text-gray-400">Replying to {replyTo.senderName}</div>}

                    {type === 'text' && <div className={`p-3 rounded-lg shadow max-w-md text-left ${isYou ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-200'}`}>{text}</div>}

                    {type === 'call' && (
                        <div className="flex items-center justify-center space-x-2 bg-gray-800/50 border border-gray-700 rounded-full px-4 py-2 mx-auto my-2">
                            <div className={`p-1.5 rounded-full ${(text || '').includes('Video') ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                                {(text || '').includes('Video') ? <Video size={16} /> : <Phone size={16} />}
                            </div>
                            <span className="text-sm text-gray-300 font-medium">{text || 'Call'}</span>
                            <span className="text-xs text-gray-500 ml-2">{time}</span>
                        </div>
                    )}

                    {type === 'image' && <div className="p-2 rounded-lg bg-gray-800 max-w-xs"><img src={url} className="rounded-md" />{text && <p className="text-sm mt-2 text-gray-200">{text}</p>}</div>}

                    {(type === 'file' || type === 'video') && (
                        <div className={`p-3 rounded-lg shadow-md max-w-md w-64 text-left ${isYou ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-200'}`}>
                            <div className="flex items-center">
                                <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${isYou ? 'bg-blue-500' : 'bg-gray-700'}`}>
                                    {type === 'video' ? <Video className="text-white" /> : <FileText className="text-white" />}
                                </div>
                                <div className="ml-3 min-w-0">
                                    <p className="text-sm font-medium truncate">{fileName}</p>
                                    <p className={`text-xs ${isYou ? 'text-blue-200' : 'text-gray-400'}`}>{formatFileSize(fileSize)}</p>
                                </div>
                            </div>
                            {text && <p className="text-sm mt-2 pt-2 border-t border-white/20">{text}</p>}
                        </div>
                    )}

                    <div className={`flex space-x-1 z-10 ${isYou ? 'justify-end' : ''} mt-1`}>
                        {reactions && Object.entries(reactions).map(([e, u]) => <span key={e} className="bg-gray-700 px-1.5 rounded-full text-xs text-white border border-gray-600">{e} {u.length}</span>)}
                        {replyCount > 0 && <button onClick={(e) => { e.stopPropagation(); onOpenThread(id) }} className="text-xs text-blue-400">{replyCount} replies</button>}
                    </div>
                    {type !== 'call' && <span className={`text-xs text-gray-500 mt-1 ${isGrouped ? 'hidden' : 'block'}`}>{time}</span>}
                </div>

                {/* --- Toolbox --- */}
                {!isSelectionMode && (
                    <div ref={toolboxRef} className={`relative z-20 flex-shrink-0 ${isYou ? 'mr-2' : 'ml-2'} self-center ${isHovered || isMenuOpen ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
                        <div className="flex bg-gray-800 border border-gray-600 rounded-full shadow-lg">
                            <button onClick={(e) => { e.stopPropagation(); setIsMenuOpen(true); }} className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full"><MoreVertical size={18} /></button>
                        </div>

                        {/* Menu */}
                        {isMenuOpen && (
                            <MessageContextMenu
                                parentRef={toolboxRef}
                                message={message}
                                isYou={isYou}
                                onClose={() => setIsMenuOpen(false)}
                                onDeleteMessage={onDeleteMessage}
                                onReplyToMessage={onReplyToMessage}
                                onStarMessage={onStarMessage}
                                onSelectMessage={onSelectMessage}
                                onShareMessage={onShareMessage}
                                onAddReaction={onAddReaction}
                            />
                        )}
                    </div>
                )}

            </div>
        </div>
    );
};

// --- Input ---
export const MessageInput = ({ onSendMessage, onOpenUploadModal, activeContact, replyingToMessage, onCancelReply }) => {
    const [text, setText] = useState('');
    const inputRef = useRef(null);
    useEffect(() => { if (replyingToMessage) inputRef.current?.focus(); }, [replyingToMessage]);

    return (
        <footer className="bg-gray-800/50 border-t border-white/10 flex-shrink-0 relative">
            {replyingToMessage && (
                <div className="px-4 py-2 bg-gray-700/50 flex justify-between items-center">
                    <div className="text-xs text-gray-300">Replying to <span className="font-bold">{replyingToMessage.senderName}</span></div>
                    <button onClick={onCancelReply}><X size={16} className="text-gray-400" /></button>
                </div>
            )}
            <form className="flex items-center space-x-3 p-4" onSubmit={(e) => { e.preventDefault(); if (text.trim() && activeContact) { onSendMessage(text, 'text'); setText(''); } }}>
                <button type="button" onClick={onOpenUploadModal} disabled={!activeContact} className="text-gray-400 hover:text-white"><Plus size={24} /></button>
                <div className="flex-1 relative">
                    <input ref={inputRef} type="text" value={text} onChange={(e) => setText(e.target.value)} disabled={!activeContact} placeholder={activeContact ? "Type a message..." : "Select chat"} className="w-full px-4 py-2 rounded-full bg-gray-700 text-white border-gray-600 focus:ring-blue-500 focus:outline-none" />
                </div>
                <button type="submit" disabled={!activeContact || !text.trim()} className="bg-blue-500 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-blue-600 disabled:opacity-50"><SendHorizontal size={20} /></button>
            </form>
        </footer>
    );
};

// --- Message List ---
export const MessageList = ({ messages, onAddReaction, onDeleteMessage, contactDetails, onReplyToMessage, onStarMessage, onSelectMessage, onReplyPrivately, onShareMessage, selectedMessages, workspace, onOpenThread, currentUser }) => {
    const endRef = useRef(null);
    useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

    return (
        <CustomScrollbar className="flex-1 p-6 overflow-y-auto space-y-1">
            {messages.map((msg, idx) => {
                const prev = messages[idx - 1];
                const isGrouped = prev && prev.senderName === msg.senderName && msg.type === 'text' && prev.type === 'text';
                return <MessageItem key={msg.id} message={msg} isGrouped={isGrouped} onAddReaction={onAddReaction} onDeleteMessage={onDeleteMessage} contactDetails={contactDetails} onReplyToMessage={onReplyToMessage} onStarMessage={onStarMessage} onSelectMessage={onSelectMessage} onReplyPrivately={onReplyPrivately} onShareMessage={onShareMessage} isSelected={selectedMessages.includes(msg.id)} workspaceType={workspace.type} onOpenThread={onOpenThread} isSelectionMode={selectedMessages.length > 0} currentUser={currentUser} />;
            })}
            <div ref={endRef} />
        </CustomScrollbar>
    );
};