import React, { useState, useRef, useEffect } from 'react';
import { X, Mail, Loader2, User, Save,Palette, RotateCcw, UploadCloud, Video, FileText, SendHorizontal, Search } from 'lucide-react';
import CustomScrollbar from '../ui/CustomScrollbar';
import { MessageItem } from '../chat/ChatComponents';
import { MessageInput } from '../chat/ChatComponents';
import { GitBranch } from 'lucide-react';

export const NewMessageModal = ({ onStartChat, onClose }) => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email) { setError('Please enter an email address.'); return; }
        setIsLoading(true); setError('');
        const success = onStartChat(email);
        setIsLoading(false);
        if (!success) setError('User not found.');
    };

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
            <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-sm border border-white/10">
                <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-semibold text-white">Start New Chat</h3><button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700"><X size={20} /></button></div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <p className="text-sm text-gray-300">Enter the email of the person you want to chat with.</p>
                    <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} /><input type="email" placeholder="user@example.com" className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button type="submit" disabled={isLoading} className="w-full bg-blue-500 text-white py-2 rounded-lg font-semibold hover:bg-blue-600 flex items-center justify-center">{isLoading && <Loader2 className="animate-spin mr-2" size={20} />} Find and Chat</button>
                </form>
            </div>
        </div>
    );
};

export const ProfileModal = ({ user, onClose, onSave }) => {
    const [name, setName] = useState(user.name);
    const [isLoading, setIsLoading] = useState(false);
    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
            <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-sm border border-white/10">
                <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-semibold text-white">My Profile</h3><button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700"><X size={20} /></button></div>
                <form onSubmit={(e) => { e.preventDefault(); setIsLoading(true); setTimeout(() => { onSave(name); setIsLoading(false); }, 500); }} className="space-y-4">
                    <div className="flex flex-col items-center"><img src={user.avatar} alt="You" className="w-24 h-24 rounded-full border-4 border-blue-500 mb-4" /></div>
                    <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} /><input type="text" className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:ring-blue-500 focus:outline-none" value={name} onChange={(e) => setName(e.target.value)} /></div>
                    <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} /><input type="email" className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-700 text-gray-400 border border-gray-600 cursor-not-allowed" value={user.email} disabled /></div>
                    <button type="submit" disabled={isLoading} className="w-full bg-blue-500 text-white py-2 rounded-lg font-semibold hover:bg-blue-600 flex items-center justify-center">{isLoading && <Loader2 className="animate-spin mr-2" size={20} />} <Save size={18} className="mr-2" /> Save Changes</button>
                </form>
            </div>
        </div>
    );
};

export const FileUploadModal = ({ onClose, onSend }) => {
    const [caption, setCaption] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        setFile(f);
        if (f.type.startsWith('image/')) { const r = new FileReader(); r.onloadend = () => setPreview(r.result); r.readAsDataURL(f); }
        else if (f.type.startsWith('video/')) setPreview('video');
        else setPreview('file');
    };

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
            <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md border border-white/10">
                <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-semibold text-white">Upload File</h3><button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700"><X size={20} /></button></div>
                <div className="mb-4">
                    {!file ? (
                        <div className="w-full h-48 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-blue-500 hover:text-blue-400 cursor-pointer" onClick={() => fileInputRef.current.click()}><UploadCloud size={48} /><p className="mt-2 text-sm">Click to browse</p></div>
                    ) : (
                        <div className="w-full p-4 border border-gray-700 rounded-lg">
                            {preview && preview.startsWith('data:image') && <img src={preview} className="w-full rounded-lg object-contain max-h-64" />}
                            {preview === 'video' && <div className="h-48 flex flex-col items-center justify-center text-gray-300"><Video size={64} /><p className="mt-2 text-sm font-medium">{file.name}</p></div>}
                            {preview === 'file' && <div className="h-48 flex flex-col items-center justify-center text-gray-300"><FileText size={64} /><p className="mt-2 text-sm font-medium">{file.name}</p></div>}
                            <div className="text-center text-xs text-gray-400 mt-2">{file.name}<button onClick={() => { setFile(null); setPreview(null); }} className="ml-2 text-red-500 hover:text-red-400">Remove</button></div>
                        </div>
                    )}
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                </div>
                <form onSubmit={(e) => { e.preventDefault(); setIsLoading(true); setTimeout(() => { onSend(file, caption, preview); setIsLoading(false); }, 500); }} className="space-y-4">
                    <input type="text" placeholder="Add a caption..." value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button type="submit" disabled={!file || isLoading} className="w-full bg-blue-500 text-white py-2 rounded-lg font-semibold hover:bg-blue-600 flex items-center justify-center">{isLoading && <Loader2 className="animate-spin mr-2" size={20} />} <SendHorizontal size={18} className="mr-2" /> Send</button>
                </form>
            </div>
        </div>
    );
};

export const GlobalSearchModal = ({ onClose, allMessages, workspaces, onSelectWorkspace }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState([]);

    useEffect(() => {
        if (searchTerm.trim().length < 2) { setResults([]); return; }
        const res = [];
        for (const wid in allMessages) {
            const w = workspaces.find(wk => wk.id === wid);
            if (!w) continue;
            const matches = allMessages[wid].filter(m => m.text && m.text.toLowerCase().includes(searchTerm.toLowerCase()));
            if (matches.length) res.push({ workspaceId: wid, workspaceName: w.name, messages: matches });
        }
        setResults(res);
    }, [searchTerm, allMessages, workspaces]);

    return (
        <div className="absolute inset-0 z-50 flex items-start justify-center pt-20 bg-black bg-opacity-70 backdrop-blur-sm">
            <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-2xl border border-white/10 flex flex-col max-h-[70vh]">
                <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-semibold text-white">Global Search</h3><button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700"><X size={20} /></button></div>
                <div className="relative mb-4"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} /><input type="text" placeholder="Search..." className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:ring-blue-500 focus:outline-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} autoFocus /></div>
                <CustomScrollbar className="flex-1 overflow-y-auto -mr-2 pr-2">
                    {results.length > 0 ? results.map(r => (
                        <div key={r.workspaceId} className="mb-4">
                            <h4 className="text-sm font-semibold text-blue-400 mb-2">{r.workspaceName}</h4>
                            {r.messages.map(m => (
                                <button key={m.id} onClick={() => { onSelectWorkspace(r.workspaceId); onClose(); }} className="w-full text-left p-2 rounded-lg bg-gray-700 hover:bg-gray-600 mb-2">
                                    <p className="text-xs text-gray-400">{m.senderName} • {m.time}</p>
                                    <p className="text-sm text-gray-200">{m.text}</p>
                                </button>
                            ))}
                        </div>
                    )) : searchTerm.length > 1 && <p className="text-center text-gray-400">No results found.</p>}
                </CustomScrollbar>
            </div>
        </div>
    );
};

export const StarredMessagesModal = ({ onClose, starredMessages, onSelectWorkspace, contactDetails }) => (
    <div className="absolute inset-0 z-50 flex items-start justify-center pt-20 bg-black bg-opacity-70 backdrop-blur-sm">
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-2xl border border-white/10 flex flex-col max-h-[70vh]">
            <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-semibold text-white">Starred Messages</h3><button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700"><X size={20} /></button></div>
            <CustomScrollbar className="flex-1 overflow-y-auto -mr-2 pr-2">
                {starredMessages.length > 0 ? starredMessages.map(msg => (
                    <button key={msg.id} onClick={() => { onSelectWorkspace(msg.workspaceId); onClose(); }} className="w-full text-left p-3 rounded-lg bg-gray-700 hover:bg-gray-600 mb-2">
                        <div className="flex justify-between items-center mb-1"><span className="text-sm font-semibold text-blue-400">{msg.workspaceName}</span><span className="text-xs text-gray-400">{msg.time}</span></div>
                        <div className="flex items-center"><img src={msg.senderName === 'You' ? contactDetails['you'].avatar : msg.avatar} className="w-6 h-6 rounded-full mr-2" /><span className="text-sm font-medium text-gray-200">{msg.senderName}</span></div>
                        <p className="text-sm text-gray-300 mt-1 truncate">{msg.text || msg.fileName || 'Image'}</p>
                    </button>
                )) : <p className="text-center text-gray-400">No starred messages.</p>}
            </CustomScrollbar>
        </div>
    </div>
);

export const ThreadModal = ({ onClose, threadMessages, onSendMessage, onAddReaction, onDeleteMessage, contactDetails, onReplyToMessage, onStarMessage, onSelectMessage, onReplyPrivately, onShareMessage, selectedMessages, workspaceType, typingIndicator }) => {
    const originalMessage = threadMessages[0];
    const replies = threadMessages.slice(1);
    if(!originalMessage) return null;

    return (
        <div className="absolute inset-0 z-40 flex justify-end">
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative w-full max-w-2xl h-full bg-gray-900/90 backdrop-blur-xl border-l border-white/10 shadow-2xl flex flex-col">
                <header className="p-4 flex justify-between items-center border-b border-white/10 flex-shrink-0">
                    <div className="flex items-center"><GitBranch className="w-5 h-5 text-gray-400 mr-2" /><h2 className="text-lg font-semibold text-white">Thread</h2></div>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700"><X size={20} /></button>
                </header>
                <div className="h-full flex-1 flex flex-col bg-transparent min-h-0 relative">
                    <CustomScrollbar className="flex-1 p-6 overflow-y-auto space-y-1">
                        <MessageItem message={originalMessage} isGrouped={false} onAddReaction={onAddReaction} onDeleteMessage={onDeleteMessage} contactDetails={contactDetails} onReplyToMessage={onReplyToMessage} onStarMessage={onStarMessage} onSelectMessage={onSelectMessage} onReplyPrivately={onReplyPrivately} onShareMessage={onShareMessage} isSelected={selectedMessages.includes(originalMessage.id)} workspaceType={workspaceType} onOpenThread={()=>{}} isSelectionMode={selectedMessages.length>0} />
                        <div className="text-center py-2"><span className="text-xs text-gray-400 font-medium">{replies.length} Replies</span></div>
                        {replies.map((msg, i) => (
                             <MessageItem key={msg.id} message={msg} isGrouped={false} onAddReaction={onAddReaction} onDeleteMessage={onDeleteMessage} contactDetails={contactDetails} onReplyToMessage={onReplyToMessage} onStarMessage={onStarMessage} onSelectMessage={onSelectMessage} onReplyPrivately={onReplyPrivately} onShareMessage={onShareMessage} isSelected={selectedMessages.includes(msg.id)} workspaceType={workspaceType} onOpenThread={()=>{}} isSelectionMode={selectedMessages.length>0} />
                        ))}
                    </CustomScrollbar>
                    {typingIndicator && <div className="px-6 pb-1 text-xs text-blue-400 italic">{typingIndicator}</div>}
                    <MessageInput onSendMessage={onSendMessage} activeContact={true} />
                </div>
            </div>
        </div>
    );
};
export const SettingsModal = ({ onClose, widgetColors, setWidgetColors }) => {
    const widgets = [
        { id: 'ai', label: 'AI Studio' },
        { id: 'music', label: 'Music Player' },
        { id: 'chat', label: 'Group Chat' },
        { id: 'stocks', label: 'Stock Market' },
        { id: 'weather', label: 'Weather' },
        { id: 'calc', label: 'Calculator' },
        { id: 'todos', label: 'To-Do List' },
        { id: 'files', label: 'Pinned Files' },
        { id: 'team', label: 'Team Members' },
        { id: 'security', label: 'Security' },
        { id: 'time', label: 'Focus Timer' },
    ];

    const colors = [
        { name: 'Default', class: '' }, // Empty string = default glass
        { name: 'Blue', class: 'bg-blue-900/90' },
        { name: 'Purple', class: 'bg-purple-900/90' },
        { name: 'Green', class: 'bg-emerald-900/90' },
        { name: 'Red', class: 'bg-red-900/90' },
        { name: 'Orange', class: 'bg-orange-900/90' },
        { name: 'Pink', class: 'bg-pink-900/90' },
        { name: 'Teal', class: 'bg-teal-900/90' },
        { name: 'Black', class: 'bg-black' },
    ];

    const handleColorChange = (widgetId, colorClass) => {
        setWidgetColors(prev => ({
            ...prev,
            [widgetId]: colorClass
        }));
    };

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
            <div className="bg-gray-800 p-6 rounded-xl shadow-2xl w-full max-w-2xl border border-white/10 max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-6 flex-shrink-0">
                    <div className="flex items-center">
                        <Palette className="text-blue-500 mr-2" />
                        <h3 className="text-xl font-bold text-white">Customize Appearance</h3>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-gray-700 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4">
                    {widgets.map((widget) => (
                        <div key={widget.id} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-white font-medium">{widget.label}</span>
                                <span className="text-xs text-gray-500 uppercase tracking-wider">Select Color</span>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {colors.map((color) => (
                                    <button
                                        key={color.name}
                                        onClick={() => handleColorChange(widget.id, color.class)}
                                        className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${color.class || 'bg-gray-700'} 
                                            ${widgetColors[widget.id] === color.class ? 'border-white ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-900' : 'border-transparent opacity-70 hover:opacity-100'}
                                        `}
                                        title={color.name}
                                    >
                                        {/* Show X for reset/default */}
                                        {color.name === 'Default' && <RotateCcw size={14} className="mx-auto text-gray-400" />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-700 flex justify-end">
                    <button onClick={onClose} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};