import React from 'react';
import { LayoutGrid, Plus, Search, Star, LogOut, User, Settings } from 'lucide-react';
import CustomScrollbar from '../ui/CustomScrollbar';

const WorkspaceSidebar = ({ workspaces,onOpenSettings, activeWorkspaceId, currentUser, onSelectWorkspace, onLogout, onNewMessage, onProfileClick, onOpenSearch, onOpenStarred }) => {
    return (
        // 1. Changed width to w-80 (320px) to make it wide
        <nav className="w-80 h-full bg-white dark:bg-black shadow-md flex flex-col border-r border-gray-200 dark:border-gray-800 transition-all duration-300">
            
            {/* Header Section */}
            <div className="p-6 flex items-center space-x-3 border-b border-gray-200 dark:border-gray-800">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <LayoutGrid className="text-white" size={20} />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-gray-800 dark:text-white tracking-tight">Visionary</h1>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Workspace</p>
                </div>
            </div>
            
            {/* Chat List Section */}
            <div className="flex-1 overflow-hidden flex flex-col">
                <div className="px-6 pt-6 pb-2">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Recent Chats</p>
                </div>

                <CustomScrollbar className="flex-1 overflow-y-auto px-4 space-y-2 pb-4">
                    {workspaces.map(w => (
                        <button 
                            key={w.id} 
                            onClick={() => onSelectWorkspace(w.id)} 
                            className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 group
                                ${activeWorkspaceId === w.id 
                                    ? 'bg-blue-600 shadow-md shadow-blue-900/20' 
                                    : 'hover:bg-gray-100 dark:hover:bg-gray-800 bg-transparent'
                                }`}
                        >
                            {/* Avatar */}
                            <div className="relative flex-shrink-0">
                                <img src={w.avatar} alt={w.name} className="w-10 h-10 rounded-full object-cover border-2 border-transparent group-hover:border-gray-300 dark:group-hover:border-gray-600 transition-colors" />
                                {w.unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border-2 border-white dark:border-black rounded-full"></span>
                                )}
                            </div>

                            {/* Name & Info */}
                            <div className="ml-3 flex-1 text-left min-w-0">
                                <div className="flex justify-between items-center">
                                    <span className={`text-sm font-semibold truncate ${activeWorkspaceId === w.id ? 'text-white' : 'text-gray-700 dark:text-gray-200'}`}>
                                        {w.name}
                                    </span>
                                    {w.unreadCount > 0 && (
                                        <span className="text-xs font-bold bg-white text-blue-600 px-1.5 py-0.5 rounded-md shadow-sm">
                                            {w.unreadCount}
                                        </span>
                                    )}
                                </div>
                                <p className={`text-xs truncate ${activeWorkspaceId === w.id ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>
                                    {w.type === 'group' ? 'Group Chat' : 'Direct Message'}
                                </p>
                            </div>
                        </button>
                    ))}
                </CustomScrollbar>
            </div>

            {/* Bottom Actions Section */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                <div className="grid grid-cols-4 gap-2 mb-4">
                    <ActionButton icon={Plus} onClick={onNewMessage} label="New" />
                    <ActionButton icon={Search} onClick={onOpenSearch} label="Search" />
                    <ActionButton icon={Star} onClick={onOpenStarred} label="Starred" />
                    <ActionButton icon={LogOut} onClick={onLogout} label="Logout" danger />
                </div>

                {currentUser && (
                    <button 
                        onClick={onProfileClick}
                        className="w-full flex items-center p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors group"
                    >
                        <img src={currentUser.avatar} alt="You" className="w-9 h-9 rounded-full" />
                        <div className="ml-3 text-left flex-1">
                            <p className="text-sm font-bold text-gray-800 dark:text-white">{currentUser.name}</p>
                            <p className="text-xs text-gray-500">View Profile</p>
                        </div>
                        <Settings size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                    </button>
                )}
            </div>
        </nav>
    );
};

// Helper component for the small bottom buttons
const ActionButton = ({ icon: Icon, onClick, label, danger }) => (
    <button 
        onClick={onClick}
        title={label}
        className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all
            ${danger 
                ? 'text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30' 
                : 'text-gray-500 dark:text-gray-400 hover:bg-blue-100 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-white'
            }`}
    >
        <Icon size={20} />
        <span className="text-[10px] mt-1 font-medium">{label}</span>
    </button>
);

export default WorkspaceSidebar;