import React from 'react';

const CustomScrollbar = ({ children, className = '' }) => {
    const scrollbarStyles = `
        /* Light mode scrollbar */
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        
        /* Dark mode scrollbar */
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #475569; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #64748b; }
        
        @keyframes slideFadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .message-animate-in { animation: slideFadeIn 0.3s ease-out; }
    `;
    return (
        <>
            <style>{scrollbarStyles}</style>
            <div className={`custom-scrollbar ${className}`}>{children}</div>
        </>
    );
};

export default CustomScrollbar;