import React from 'react';
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff } from 'lucide-react';

const CallModal = ({
    stream,
    myVideo,
    userVideo,
    callAccepted,
    callEnded,
    userName,
    callType,
    onEndCall,
    isMuted,
    toggleMute,
    isVideoOff,
    toggleVideo
}) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm">
            <div className="relative w-full max-w-4xl h-[80vh] bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-800 flex flex-col">

                {/* Header */}
                <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/60 to-transparent z-10 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
                            {userName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h3 className="text-white font-semibold text-lg">{userName}</h3>
                            <p className="text-gray-300 text-sm">{callAccepted && !callEnded ? "Connected" : "Calling..."}</p>
                        </div>
                    </div>
                    <div className="bg-gray-800/50 px-3 py-1 rounded-full border border-white/10">
                        <span className="text-xs text-gray-300 uppercase tracking-wider font-medium">
                            {callType === 'video' ? 'Video Call' : 'Voice Call'}
                        </span>
                    </div>
                </div>

                {/* Video Area */}
                <div className="flex-1 relative bg-gray-950 flex items-center justify-center">
                    {/* Remote Video (Main) */}
                    {callAccepted && !callEnded ? (
                        callType === 'video' ? (
                            <video
                                playsInline
                                ref={userVideo}
                                autoPlay
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center">
                                <div className="w-32 h-32 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-4xl mb-4 shadow-2xl">
                                    {userName?.charAt(0).toUpperCase()}
                                </div>
                                <p className="text-gray-400 text-xl animate-pulse">Voice Connected</p>
                            </div>
                        )
                    ) : (
                        <div className="flex flex-col items-center justify-center animate-pulse">
                            <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center mb-4">
                                <Phone size={40} className="text-gray-400" />
                            </div>
                            <p className="text-gray-400 text-lg">Waiting for answer...</p>
                        </div>
                    )}

                    {/* Local Video (PIP) - Only show if video call */}
                    {stream && callType === 'video' && (
                        <div className="absolute bottom-24 right-6 w-48 h-36 bg-gray-800 rounded-xl overflow-hidden shadow-lg border-2 border-gray-700">
                            <video
                                playsInline
                                muted
                                ref={myVideo}
                                autoPlay
                                className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : ''}`}
                            />
                            {isVideoOff && (
                                <div className="w-full h-full flex items-center justify-center bg-gray-800">
                                    <VideoOff size={24} className="text-gray-500" />
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent flex justify-center items-center space-x-6">
                    <button
                        onClick={toggleMute}
                        className={`p-4 rounded-full transition-all duration-200 ${isMuted ? 'bg-white text-gray-900' : 'bg-gray-700/80 text-white hover:bg-gray-600'}`}
                    >
                        {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                    </button>

                    <button
                        onClick={onEndCall}
                        className="p-5 rounded-full bg-red-500 text-white hover:bg-red-600 shadow-lg transform hover:scale-105 transition-all duration-200"
                    >
                        <PhoneOff size={32} />
                    </button>

                    {callType === 'video' && (
                        <button
                            onClick={toggleVideo}
                            className={`p-4 rounded-full transition-all duration-200 ${isVideoOff ? 'bg-white text-gray-900' : 'bg-gray-700/80 text-white hover:bg-gray-600'}`}
                        >
                            {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CallModal;
