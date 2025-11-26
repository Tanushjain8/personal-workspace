import React from 'react';
import { Cpu, BarChart3, Clock } from 'lucide-react';
import { BentoGridItem, WidgetHeader, LiveDataWidget } from '../components/widgets/BaseWidgets';
import { NseStockWidget, SecurityWidget, TodoListWidget, PinnedFilesWidget, TeamMembersWidget, AiGenerationWidget, MusicPlayerWidget, FocusTimerWidget } from '../components/widgets/FunctionalWidgets';
import GroupChatWidget from '../components/widgets/GroupChatWidget';

const VisionaryDashboard = ({ workspace, onBackToHome, messages, todos, files, onPinMessage, onSendMessage, onToggleTodo, onAddTodo, onAddReaction, onDeleteMessage, onOpenUploadModal, typingIndicator, theme, setTheme, customColor, setCustomColor, widgetColor, setWidgetColor, finnhubKey, setFinnhubKey, contactDetails, focusedWidget, setFocusedWidget, ...chatProps }) => {

    // 1. Helper to toggle focus. If clicking same widget, it closes (sets to null).
    const handleToggle = (widgetId) => {
        setFocusedWidget(prev => prev === widgetId ? null : widgetId);
    };

    // 2. If a widget is focused, show ONLY that widget in full screen mode
    if (focusedWidget) {
        return (
            <main className="flex-1 h-full p-6 overflow-y-auto custom-scrollbar bg-gray-950">
                <h1 className="text-3xl font-bold text-white mb-6">{workspace.name}</h1>
                <div className="h-full" style={{ height: 'calc(100% - 60px)' }}>
                    {focusedWidget === 'chat' && <GroupChatWidget
                        workspace={workspace}
                        messages={messages}
                        onSendMessage={onSendMessage}
                        onAddReaction={onAddReaction}
                        onDeleteMessage={onDeleteMessage}
                        onOpenUploadModal={onOpenUploadModal}
                        typingIndicator={typingIndicator}
                        contactDetails={contactDetails}
                        onPinMessage={onPinMessage}
                        className="h-full"
                        {...chatProps}
                    />}
                    {focusedWidget === 'stocks' && <NseStockWidget finnhubKey={finnhubKey} className="h-full" isFocused={true} onToggleFocus={() => handleToggle('stocks')} />}
                    {focusedWidget === 'security' && <SecurityWidget theme={theme} setTheme={setTheme} customColor={customColor} setCustomColor={setCustomColor} widgetColor={widgetColor} setWidgetColor={setWidgetColor} finnhubKey={finnhubKey} setFinnhubKey={setFinnhubKey} className="h-full" isFocused={true} onToggleFocus={() => handleToggle('security')} />}
                    {focusedWidget === 'todos' && <TodoListWidget todos={todos} onToggleTodo={onToggleTodo} onAddTodo={onAddTodo} className="h-full" isFocused={true} onToggleFocus={() => handleToggle('todos')} />}
                    {focusedWidget === 'files' && <PinnedFilesWidget files={files} className="h-full" isFocused={true} onToggleFocus={() => handleToggle('files')} />}
                    {focusedWidget === 'team' && <TeamMembersWidget members={workspace.members} contactDetails={contactDetails} className="h-full" isFocused={true} onToggleFocus={() => handleToggle('team')} />}
                    {/* Live Data Widgets Focused Views */}
                    {focusedWidget === 'ai' && <AiGenerationWidget className="h-full" isFocused={true} onToggleFocus={() => handleToggle('ai')} />}
                    {focusedWidget === 'music' && <MusicPlayerWidget className="h-full" isFocused={true} onToggleFocus={() => handleToggle('music')} />}
                    {focusedWidget === 'time' && <FocusTimerWidget className="h-full" isFocused={true} onToggleFocus={() => handleToggle('time')} />}
                </div>
            </main>
        );
    }

    // 3. Special case for DM (Direct Messages) - always show chat full screen
    if (workspace.type === 'dm') {
        return (
            <main className="flex-1 h-full p-6 overflow-y-auto custom-scrollbar bg-gray-950">
                <h1 className="text-3xl font-bold text-white mb-6">{workspace.name}</h1>
                <div className="h-full" style={{ height: 'calc(100% - 60px)' }}>
                    <GroupChatWidget
                        workspace={workspace}
                        messages={messages}
                        onSendMessage={onSendMessage}
                        onAddReaction={onAddReaction}
                        onDeleteMessage={onDeleteMessage}
                        onOpenUploadModal={onOpenUploadModal}
                        typingIndicator={typingIndicator}
                        contactDetails={contactDetails}
                        onPinMessage={onPinMessage}
                        className="h-full"
                        {...chatProps}
                    />
                </div>
            </main>
        );
    }

    // 4. Default Grid View (Dashboard)
    return (
        <main className="flex-1 h-full p-6 overflow-y-auto custom-scrollbar bg-gray-950">
            <h1 className="text-3xl font-bold text-white mb-6">{workspace.name}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* AI Block */}
                <div className="lg:col-span-1 lg:row-span-1 h-[400px]">
                    <AiGenerationWidget className="h-full" onToggleFocus={() => handleToggle('ai')} />
                </div>

                {/* Live Stats */}
                <div className="lg:col-span-1 lg:row-span-1 h-[400px]">
                    <MusicPlayerWidget className="h-full" onToggleFocus={() => handleToggle('music')} />
                </div>
                <div className="lg:col-span-1 lg:row-span-1 h-[400px]">
                    <FocusTimerWidget className="h-full" onToggleFocus={() => handleToggle('time')} />
                </div>

                {/* Functional Widgets */}
                <div className="lg:col-span-1 lg:row-span-1 h-[400px]"><NseStockWidget finnhubKey={finnhubKey} className="h-full" onToggleFocus={() => handleToggle('stocks')} /></div>
                <div className="lg:col-span-1 lg:row-span-1 h-[400px]"><SecurityWidget theme={theme} setTheme={setTheme} customColor={customColor} setCustomColor={setCustomColor} widgetColor={widgetColor} setWidgetColor={setWidgetColor} finnhubKey={finnhubKey} setFinnhubKey={setFinnhubKey} className="h-full" onToggleFocus={() => handleToggle('security')} /></div>

                {/* Main Chat - 2x2 */}
                <div className="lg:col-span-2 lg:row-span-2 h-full"><GroupChatWidget workspace={workspace} messages={messages} onSendMessage={onSendMessage} onAddReaction={onAddReaction} onDeleteMessage={onDeleteMessage} onOpenUploadModal={onOpenUploadModal} typingIndicator={typingIndicator} contactDetails={contactDetails} className="h-full" onToggleFocus={() => handleToggle('chat')} {...chatProps} /></div>

                {/* Right Side Widgets */}
                <div className="lg:col-span-1 lg:row-span-1 h-[400px]"><TeamMembersWidget members={workspace.members} contactDetails={contactDetails} className="h-full" onToggleFocus={() => handleToggle('team')} /></div>
                <div className="lg:col-span-1 lg:row-span-1 h-[400px]"><PinnedFilesWidget files={files} className="h-full" onToggleFocus={() => handleToggle('files')} /></div>
                <div className="lg:col-span-1 lg:row-span-1 h-[400px]"><TodoListWidget todos={todos} onToggleTodo={onToggleTodo} onAddTodo={onAddTodo} className="h-full" onToggleFocus={() => handleToggle('todos')} /></div>
            </div>
        </main>
    );
};

export default VisionaryDashboard;