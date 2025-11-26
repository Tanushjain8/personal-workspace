import React, { useState, useEffect } from 'react';
import { ArrowLeft, Minimize2, Maximize2, Phone, Video } from 'lucide-react';
import { getRandomValue } from '../../utils/helpers';

export const BentoGridItem = ({ children, className = '', customColor }) => {
    // Use the CSS variable for background, falling back to default if needed
    // The variable is set on :root, so we can just use a class or inline style that references it
    // But since we want to allow the user to override it via the variable, we should use a style that uses the variable

    return (
        <div
            className={`border rounded-2xl shadow-lg flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${className} border-white/20 dark:border-white/10`}
            style={{ backgroundColor: 'var(--widget-bg-color, rgba(255, 255, 255, 0.05))', backdropFilter: 'blur(16px)' }}
        >
            {children}
        </div>
    );
};
export const WidgetHeader = ({ title, icon: Icon, onToggleFocus, isFocused = false, onBackToHome = null, typingIndicator = null, onVoiceCall = null, onVideoCall = null }) => (
    <header className="p-4 flex justify-between items-center border-b border-white/10 flex-shrink-0">
        <div className="flex items-center min-w-0">
            {onBackToHome && (
                <button onClick={onBackToHome} className="p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded-full mr-2">
                    <ArrowLeft size={18} />
                </button>
            )}
            {Icon && <Icon className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />}
            <div className="flex flex-col min-w-0">
                <h2 className="text-lg font-semibold text-white truncate">{title}</h2>
                {typingIndicator && <span className="text-xs text-blue-400 truncate italic">{typingIndicator}</span>}
            </div>
        </div>
        <div className="flex items-center space-x-2">
            {onVoiceCall && (
                <button onClick={onVoiceCall} className="p-2 text-gray-400 hover:text-green-400 hover:bg-white/10 rounded-full transition-colors" title="Voice Call">
                    <Phone size={18} />
                </button>
            )}
            {onVideoCall && (
                <button onClick={onVideoCall} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-white/10 rounded-full transition-colors" title="Video Call">
                    <Video size={18} />
                </button>
            )}
            {/* This button triggers the Pop-up/Pop-down */}
            {onToggleFocus && (
                <button
                    onClick={(e) => { e.stopPropagation(); onToggleFocus(); }}
                    className="p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                    title={isFocused ? "Minimize" : "Maximize"}
                >
                    {isFocused ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
            )}
        </div>
    </header>
);

// Updated to include Header for maximize button
export const LiveDataWidget = ({ title, unit, min, max, decimals, icon: Icon, onToggleFocus, isFocused, className = "lg:col-span-1 lg:row-span-1" }) => {
    const [value, setValue] = useState(getRandomValue(min, max, decimals));
    useEffect(() => {
        const interval = setInterval(() => { setValue(getRandomValue(min, max, decimals)); }, 2500);
        return () => clearInterval(interval);
    }, [min, max, decimals]);

    return (
        // Use the passed className here to allow height control
        <BentoGridItem className={isFocused ? "h-full" : className}>
            <WidgetHeader title={title} icon={Icon} onToggleFocus={onToggleFocus} isFocused={isFocused} />
            <div className="h-full flex flex-col justify-center p-6">
                <p className="text-6xl font-bold text-white mb-2">{value}<span className="text-5xl text-gray-400">{unit}</span></p>
                <p className="text-sm text-gray-300">Live updated metrics</p>
            </div>
        </BentoGridItem>
    );
};
