import React from 'react';
import { MessageSquare, Star, Trash2, X } from 'lucide-react';
import { BentoGridItem, WidgetHeader } from './BaseWidgets';
import { MessageList, MessageInput } from '../chat/ChatComponents';

const SelectionActionBar = ({ selectedCount, onStar, onDelete, onClear }) => (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 bg-gray-900 border border-gray-600 rounded-lg shadow-xl p-3 flex items-center space-x-4 text-white">
        <span className="text-sm font-medium">{selectedCount} Selected</span>
        <button onClick={onStar} className="p-2 hover:bg-gray-700 rounded-full text-yellow-400"><Star size={18} /></button>
        <button onClick={onDelete} className="p-2 hover:bg-gray-700 rounded-full text-red-400"><Trash2 size={18} /></button>
        <button onClick={onClear} className="p-2 hover:bg-gray-700 rounded-full text-gray-400"><X size={20} /></button>
    </div>
);

const GroupChatWidget = ({ workspace, messages, onSendMessage, onAddReaction, onDeleteMessage, onOpenUploadModal, typingIndicator, contactDetails, className, onToggleFocus, isFocused, onBackToHome, ...props }) => {
    return (
        <BentoGridItem className={`p-0 ${className}`}>
            <WidgetHeader
                title={workspace.type === 'dm' ? workspace.name : "Group Chat"}
                icon={MessageSquare}
                onBackToHome={onBackToHome}
                onToggleFocus={onToggleFocus}
                isFocused={isFocused}
                typingIndicator={typingIndicator}
                onVoiceCall={props.onVoiceCall}
                onVideoCall={props.onVideoCall}
            />
            <div className="h-full flex-1 flex flex-col bg-transparent min-h-0 relative">
                <MessageList messages={messages} onAddReaction={onAddReaction} onDeleteMessage={onDeleteMessage} contactDetails={contactDetails} workspace={workspace} {...props} />
                {props.selectedMessages.length > 0 && <SelectionActionBar selectedCount={props.selectedMessages.length} onStar={() => props.onStarMessage(props.selectedMessages)} onDelete={() => onDeleteMessage(props.selectedMessages, 'me')} onClear={props.onClearSelection} />}
                <MessageInput onSendMessage={onSendMessage} onOpenUploadModal={onOpenUploadModal} activeContact={workspace} replyingToMessage={props.replyingToMessage} onCancelReply={props.onCancelReply} />
            </div>
        </BentoGridItem>
    );
};

export default GroupChatWidget;