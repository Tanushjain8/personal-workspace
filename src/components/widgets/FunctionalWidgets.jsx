import React, { useState, useEffect, useRef } from 'react';
// ONE single import line for all icons to prevent duplicates
import {
    Landmark, ArrowUp, ArrowDown, ShieldCheck, Smartphone, Sun, Moon, History,
    CheckSquare, Plus, FileText, Users2, Image as ImageIcon, Loader2, Sparkles,
    Music, Play, Pause, SkipBack, SkipForward, Search, Timer, RotateCcw
} from 'lucide-react';
import { BentoGridItem, WidgetHeader } from './BaseWidgets';
import CustomScrollbar from '../ui/CustomScrollbar';

// --- 1. Stock Market Widget ---
export const NseStockWidget = ({ className, onToggleFocus, isFocused, finnhubKey }) => {
    // Initial watchlist - Empty by default, user adds stocks
    const [prices, setPrices] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);

    // Real API Data Fetching
    useEffect(() => {
        if (!finnhubKey) return;

        const fetchPrices = async () => {
            const updatedPrices = await Promise.all(prices.map(async (stock) => {
                try {
                    // Use symbol directly if available, otherwise try to guess or use code
                    // Finnhub symbols for NSE are usually like "RELIANCE.NS"
                    const symbol = stock.code.includes('.') ? stock.code : `${stock.code}.NS`;
                    const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${finnhubKey}`);
                    const data = await response.json();

                    if (data.c) { // c is current price, d is change
                        return {
                            ...stock,
                            price: data.c,
                            change: data.d,
                            iconColor: data.d >= 0 ? 'text-green-500' : 'text-red-500'
                        };
                    }
                    return stock;
                } catch (e) {
                    console.error("Error fetching stock:", stock.code, e);
                    return stock;
                }
            }));
            setPrices(updatedPrices);
        };

        fetchPrices();
        const interval = setInterval(fetchPrices, 10000); // Poll every 10s to avoid rate limits
        return () => clearInterval(interval);
    }, [finnhubKey, prices.length]); // Re-run if key changes or stocks added

    // Search Logic
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.trim()) {
                setLoading(true);
                if (finnhubKey) {
                    // API Search
                    try {
                        const response = await fetch(`https://finnhub.io/api/v1/search?q=${searchQuery}&token=${finnhubKey}`);
                        const data = await response.json();
                        if (data.result) {
                            // Filter for Indian stocks if possible, or just show top results
                            // Finnhub search returns global results. We can try to filter for .NS or .BO
                            let results = data.result
                                .filter(item => item.symbol.includes('.NS') || item.symbol.includes('.BO'))
                                .slice(0, 3) // Limit to top 3 to strictly avoid rate limits
                                .map(item => ({
                                    id: item.symbol,
                                    name: item.description,
                                    code: item.symbol,
                                    price: null // Null indicates loading
                                }))
                                .filter(stock => !prices.some(p => p.code === stock.code));

                            setSearchResults(results); // Show names immediately

                            // Fetch prices for these results one by one to be safe
                            const resultsWithPrices = [...results];
                            for (let i = 0; i < resultsWithPrices.length; i++) {
                                try {
                                    const quoteRes = await fetch(`https://finnhub.io/api/v1/quote?symbol=${resultsWithPrices[i].code}&token=${finnhubKey}`);
                                    const quoteData = await quoteRes.json();
                                    resultsWithPrices[i].price = quoteData.c || 0;
                                    // Update state incrementally so user sees prices appear
                                    setSearchResults([...resultsWithPrices]);
                                } catch (e) {
                                    console.error("Price fetch error", e);
                                }
                            }
                        }
                    } catch (e) {
                        console.error("Search error:", e);
                    }
                }
                setLoading(false);
            } else {
                setSearchResults([]);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery, prices, finnhubKey]);

    const addStock = async (stock) => {
        let newStock = { ...stock, change: 0, iconColor: 'text-gray-400' };

        if (finnhubKey) {
            // Fetch initial price immediately
            try {
                const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${stock.code}&token=${finnhubKey}`);
                const data = await response.json();
                if (data.c) {
                    newStock.price = data.c;
                    newStock.change = data.d;
                    newStock.iconColor = data.d >= 0 ? 'text-green-500' : 'text-red-500';
                }
            } catch (e) { console.error("Initial fetch error:", e); }
        }

        setPrices(prev => [...prev, newStock]);
        setSearchQuery('');
        setSearchResults([]);
    };

    return (
        <BentoGridItem className={`p-0 ${className}`}>
            <WidgetHeader title="NSE Stock Market" icon={Landmark} onToggleFocus={onToggleFocus} isFocused={isFocused} />

            <div className="flex flex-col h-full">
                {/* Search Bar */}
                <div className="px-4 pt-2 pb-2">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search global stocks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-gray-800/50 text-white text-xs rounded-lg py-1.5 pl-8 pr-2 border border-white/10 focus:outline-none focus:border-primary transition-colors"
                        />
                        <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />

                        {/* Search Results Dropdown */}
                        {searchResults.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-gray-900 border border-white/10 rounded-lg shadow-xl z-20 max-h-40 overflow-y-auto">
                                {searchResults.map(stock => (
                                    <button
                                        key={stock.id}
                                        onClick={() => addStock(stock)}
                                        className="w-full text-left px-3 py-2 text-xs hover:bg-white/10 flex justify-between items-center group"
                                    >
                                        <div className="flex flex-col">
                                            <span className="text-gray-200 font-medium">{stock.code}</span>
                                            <span className="text-[10px] text-gray-500 truncate max-w-[150px]">{stock.name}</span>
                                        </div>
                                        {stock.price === null ? (
                                            <Loader2 size={12} className="animate-spin text-gray-500" />
                                        ) : (
                                            stock.price > 0 && <span className="text-gray-500 group-hover:text-white">₹{stock.price.toFixed(2)}</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <CustomScrollbar className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
                    {prices.map(stock => (
                        <div key={stock.id} className="flex items-center p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group">
                            <div className={`w-8 h-8 rounded-lg ${stock.change >= 0 ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'} flex items-center justify-center transition-colors`}>
                                {stock.change >= 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                            </div>
                            <div className="ml-3 flex-1 min-w-0">
                                <div className="flex justify-between items-baseline">
                                    <p className="text-sm font-bold text-gray-200 truncate">{stock.code}</p>
                                    <p className="text-sm font-mono text-white">
                                        ₹{stock.price.toFixed(2)}
                                    </p>
                                </div>
                                <div className="flex justify-between items-center">
                                    <p className="text-[10px] text-gray-400 truncate">{stock.name}</p>
                                    <p className={`text-[10px] ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                        {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </CustomScrollbar>
            </div>
        </BentoGridItem>
    );
};

// --- 2. Security Widget ---
export const SecurityWidget = ({ theme, setTheme, customColor, setCustomColor, widgetColor, setWidgetColor, finnhubKey, setFinnhubKey, className, onToggleFocus, isFocused }) => {
    const [is2FAEnabled, setIs2FAEnabled] = useState(false);



    return (
        <BentoGridItem className={`p-0 ${className}`}>
            <WidgetHeader title="Security First" icon={ShieldCheck} onToggleFocus={onToggleFocus} isFocused={isFocused} />
            <div className="h-full overflow-y-auto p-4 space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center"><Smartphone size={18} className="text-gray-400 mr-2" /><span className="text-sm text-gray-200">2-Factor Auth</span></div>
                    <button onClick={() => setIs2FAEnabled(!is2FAEnabled)} className={`w-11 h-6 rounded-full transition-colors ${is2FAEnabled ? 'bg-primary' : 'bg-gray-600'}`}><span className={`block w-5 h-5 bg-white rounded-full transform transition ${is2FAEnabled ? 'translate-x-5' : 'translate-x-0'}`} /></button>
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center">{theme === 'light' ? <Sun size={18} className="text-gray-400 mr-2" /> : <Moon size={18} className="text-gray-400 mr-2" />}<span className="text-sm text-gray-200">Theme</span></div>
                    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className={`w-11 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-primary' : 'bg-gray-600'}`}><span className={`block w-5 h-5 bg-white rounded-full transform transition ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0'}`} /></button>
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center"><Sparkles size={18} className="text-gray-400 mr-2" /><span className="text-sm text-gray-200">Theme Color</span></div>
                    <input
                        type="color"
                        value={customColor}
                        onChange={(e) => setCustomColor(e.target.value)}
                        className="w-8 h-8 rounded cursor-pointer bg-transparent border-none"
                    />
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center"><ImageIcon size={18} className="text-gray-400 mr-2" /><span className="text-sm text-gray-200">Widget BG</span></div>
                    <div className="flex items-center gap-2">
                        <input
                            type="color"
                            value={widgetColor && widgetColor.startsWith('#') ? widgetColor : '#ffffff'}
                            onChange={(e) => setWidgetColor(e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer bg-transparent border-none"
                        />
                        <button onClick={() => setWidgetColor('rgba(255, 255, 255, 0.05)')} className="text-xs text-gray-400 hover:text-white underline">Reset</button>
                    </div>
                </div>

                <button className="w-full flex items-center justify-center p-2 rounded-lg bg-white/5 hover:bg-white/10"><History size={16} className="mr-2 text-gray-400" /><span className="text-sm text-gray-300">Login History</span></button>
            </div>
        </BentoGridItem>
    );
};

// --- 3. Todo List Widget ---
export const TodoListWidget = ({ todos, onToggleTodo, onAddTodo, className, onToggleFocus, isFocused }) => {
    const [task, setTask] = useState('');
    return (
        <BentoGridItem className={`p-0 ${className}`}>
            <WidgetHeader title="To-Do List" icon={CheckSquare} onToggleFocus={onToggleFocus} isFocused={isFocused} />
            <CustomScrollbar className="h-full overflow-y-auto p-4 space-y-3">
                {todos.map(todo => (
                    <div key={todo.id} onClick={() => onToggleTodo(todo.id)} className="flex items-center p-2 rounded-lg hover:bg-white/10 cursor-pointer">
                        <input type="checkbox" checked={todo.completed} readOnly className="w-5 h-5 text-primary bg-transparent" />
                        <span className={`ml-3 text-sm ${todo.completed ? 'text-gray-400 line-through' : 'text-gray-200'}`}>{todo.text}</span>
                    </div>
                ))}
            </CustomScrollbar>
            <form onSubmit={(e) => { e.preventDefault(); if (task.trim()) { onAddTodo(task); setTask(''); } }} className="p-4 border-t border-white/10 flex space-x-2">
                <input type="text" value={task} onChange={(e) => setTask(e.target.value)} placeholder="Add task..." className="flex-1 px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary" />
                <button type="submit" disabled={!task.trim()} className="p-2 bg-primary text-white rounded-lg"><Plus size={20} /></button>
            </form>
        </BentoGridItem>
    );
};

// --- 4. Pinned Files Widget ---
export const PinnedFilesWidget = ({ files, className, onToggleFocus, isFocused }) => (
    <BentoGridItem className={`p-0 ${className}`}>
        <WidgetHeader title="Pinned Files" icon={FileText} onToggleFocus={onToggleFocus} isFocused={isFocused} />
        <CustomScrollbar className="h-full overflow-y-auto p-4 space-y-2">
            {files.map(file => (
                <div key={file.id} className="flex items-center p-2 rounded-lg hover:bg-white/10 cursor-pointer">
                    <div className="w-8 h-8 flex items-center justify-center">{file.type === 'img' ? <ImageIcon className="text-primary" /> : <FileText className="text-gray-500" />}</div>
                    <div className="ml-3"><p className="text-sm font-medium text-gray-200">{file.name}</p><p className="text-xs text-gray-400">{file.size}</p></div>
                </div>
            ))}
        </CustomScrollbar>
    </BentoGridItem>
);

// --- 5. Team Members Widget ---
export const TeamMembersWidget = ({ members, contactDetails, className, onToggleFocus, isFocused }) => {
    const you = contactDetails['you'];
    const allMembers = [you, ...members.map(id => contactDetails[id]).filter(Boolean).filter(m => m.email !== you.email)];
    return (
        <BentoGridItem className={`p-0 ${className}`}>
            <WidgetHeader title="Team Members" icon={Users2} onToggleFocus={onToggleFocus} isFocused={isFocused} />
            <CustomScrollbar className="h-full overflow-y-auto p-4 space-y-3">
                {allMembers.map(c => (
                    <div key={c.email} className="flex items-center p-2 rounded-lg hover:bg-white/10">
                        <img src={c.avatar} alt={c.name} className="w-10 h-10 rounded-full" />
                        <div className="ml-3"><p className="text-sm font-medium text-gray-200">{c.name}</p><p className="text-xs text-gray-400">{c.title}</p></div>
                    </div>
                ))}
            </CustomScrollbar>
        </BentoGridItem>
    );
};

// --- 6. AI Generation Widget ---
export const AiGenerationWidget = ({ className, onToggleFocus, isFocused }) => {
    const [prompt, setPrompt] = useState('');
    const [imageUrl, setImageUrl] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleGenerate = (e) => {
        e.preventDefault();
        if (!prompt.trim()) return;

        setLoading(true);
        const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true`;

        setTimeout(() => {
            setImageUrl(url);
            setLoading(false);
        }, 1500);
    };

    return (
        <BentoGridItem className={`p-0 ${className}`}>
            <WidgetHeader title="AI Studio" icon={Sparkles} onToggleFocus={onToggleFocus} isFocused={isFocused} />

            <div className="flex flex-col h-full p-4">
                <div className="flex-1 bg-gray-900/50 rounded-xl overflow-hidden relative flex items-center justify-center border border-white/5 mb-4 group">
                    {loading ? (
                        <div className="flex flex-col items-center text-primary">
                            <Loader2 size={48} className="animate-spin mb-2" />
                            <p className="text-sm animate-pulse">Dreaming...</p>
                        </div>
                    ) : imageUrl ? (
                        <img src={imageUrl} alt="Generated" className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center text-gray-500">
                            <Sparkles size={48} className="mx-auto mb-2 opacity-50" />
                            <p>Enter a prompt to generate</p>
                        </div>
                    )}
                </div>

                <form onSubmit={handleGenerate} className="flex gap-2">
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="A futuristic city on Mars..."
                        className="flex-1 bg-gray-800 border-gray-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary outline-none"
                    />
                    <button
                        type="submit"
                        disabled={loading || !prompt}
                        className="bg-primary hover:bg-primary text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                        {loading ? <Loader2 size={20} className="animate-spin" /> : "Generate"}
                    </button>
                </form>
            </div>
        </BentoGridItem>
    );
};

// --- 7. Music Player Widget ---
export const MusicPlayerWidget = ({ className, onToggleFocus, isFocused }) => {
    const [currentArtist, setCurrentArtist] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [tracks, setTracks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const audioRef = useRef(null);

    // Function to fetch songs (either default list or search query)
    const fetchMusic = async (query = '') => {
        setIsLoading(true);
        try {
            let url;
            if (query) {
                // Search for specific song/artist
                url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=6`;
            } else {
                // Default "Charts" mixture for initial load
                // We search for a mix to simulate a dashboard
                url = `https://itunes.apple.com/search?term=hits&entity=song&limit=6`;
            }

            const response = await fetch(url);
            const data = await response.json();

            const formattedTracks = data.results.map((track) => ({
                id: track.trackId,
                name: track.artistName,
                genre: track.primaryGenreName, // Get real genre from API
                img: track.artworkUrl100.replace('100x100', '300x300'), // Get High Res Image
                song: track.trackName,
                audioUrl: track.previewUrl
            }));

            setTracks(formattedTracks);
        } catch (error) {
            console.error("Error fetching music:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Initial Load
    useEffect(() => {
        fetchMusic();
    }, []);

    // Handle Search Submit
    const handleSearch = (e) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            fetchMusic(searchTerm);
        }
    };

    // Audio Player Logic
    useEffect(() => {
        if (currentArtist) {
            if (audioRef.current) audioRef.current.pause();
            audioRef.current = new Audio(currentArtist.audioUrl);

            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
                playPromise
                    .then(() => setIsPlaying(true))
                    .catch(e => console.log("Playback error:", e));
            }
            audioRef.current.onended = () => setIsPlaying(false);
        }
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, [currentArtist]);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) audioRef.current.pause();
        else audioRef.current.play();
        setIsPlaying(!isPlaying);
    };

    const handleBack = () => {
        if (audioRef.current) audioRef.current.pause();
        setCurrentArtist(null);
        setIsPlaying(false);
    };

    return (
        <BentoGridItem className={`p-0 ${className}`}>
            <WidgetHeader title="Music Player" icon={Music} onToggleFocus={onToggleFocus} isFocused={isFocused} />

            <div className="h-full overflow-y-auto p-4 custom-scrollbar flex flex-col">

                {/* --- SEARCH BAR (Only visible in List View) --- */}
                {!currentArtist && (
                    <form onSubmit={handleSearch} className="relative mb-4 flex-shrink-0">
                        <input
                            type="text"
                            placeholder="Search songs or artists..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-800 text-white text-sm rounded-full py-2 pl-4 pr-10 border border-gray-700 focus:outline-none focus:border-primary transition-colors"
                        />
                        <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                            <Search size={16} />
                        </button>
                    </form>
                )}

                {/* --- CONTENT AREA --- */}
                {isLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                        <Loader2 size={32} className="animate-spin mb-2" />
                        <p className="text-xs">Fetching tunes...</p>
                    </div>
                ) : currentArtist ? (
                    // --- PLAYER VIEW ---
                    <div className="flex flex-col items-center justify-center flex-1 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                        <div className={`relative w-32 h-32 rounded-full border-4 border-gray-800 shadow-2xl flex items-center justify-center bg-black ${isPlaying ? 'animate-spin-slow' : ''}`} style={{ animationDuration: '4s' }}>
                            <img src={currentArtist.img} alt={currentArtist.name} className="w-24 h-24 rounded-full object-cover" />
                            <div className="absolute w-3 h-3 bg-gray-900 rounded-full z-10 border border-gray-700"></div>
                        </div>

                        <div className="text-center max-w-[250px]">
                            <h3 className="text-lg font-bold text-white truncate">{currentArtist.song}</h3>
                            <p className="text-sm text-gray-400 truncate">{currentArtist.name}</p>
                            <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] bg-gray-800 text-gray-500">{currentArtist.genre}</span>
                        </div>

                        <div className="flex items-center space-x-6 mt-2">
                            <button onClick={handleBack} className="p-2 rounded-full hover:bg-white/10 text-gray-400" title="Back">
                                <SkipBack size={24} />
                            </button>
                            <button onClick={togglePlay} className="p-4 rounded-full bg-primary hover:bg-primary text-white shadow-lg transform hover:scale-105 transition-all">
                                {isPlaying ? <Pause size={28} /> : <Play size={28} fill="white" />}
                            </button>
                            <button className="p-2 rounded-full hover:bg-white/10 text-gray-400">
                                <SkipForward size={24} />
                            </button>
                        </div>
                    </div>
                ) : (
                    // --- GRID LIST VIEW ---
                    <div className="grid grid-cols-2 gap-3 pb-2">
                        {tracks.length > 0 ? tracks.map(track => (
                            <button
                                key={track.id}
                                onClick={() => setCurrentArtist(track)}
                                className="flex flex-col items-center p-3 rounded-xl bg-white/5 hover:bg-white/10 hover:scale-105 transition-all group text-center border border-transparent hover:border-white/10 relative overflow-hidden"
                            >
                                <img src={track.img} alt={track.name} className="w-12 h-12 rounded-md mb-2 shadow-md object-cover" />
                                <span className="text-xs font-bold text-gray-200 truncate w-full">{track.song}</span>
                                <span className="text-[10px] text-gray-400 truncate w-full">{track.name}</span>
                            </button>
                        )) : (
                            <div className="col-span-2 text-center text-gray-500 text-sm py-4">No songs found.</div>
                        )}
                    </div>
                )}
            </div>
        </BentoGridItem>
    );
};
// --- 8. Focus Timer Widget (Adjustable) ---
export const FocusTimerWidget = ({ className, onToggleFocus, isFocused }) => {
    // Default durations in minutes
    const [workDuration, setWorkDuration] = useState(25);
    const [breakDuration, setBreakDuration] = useState(5);

    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState('work'); // 'work' or 'break'
    const [isEditing, setIsEditing] = useState(false); // New state for editing
    const [editValue, setEditValue] = useState('');

    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft]);

    const toggleTimer = () => setIsActive(!isActive);

    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(mode === 'work' ? workDuration * 60 : breakDuration * 60);
    };

    const switchMode = (newMode) => {
        setMode(newMode);
        setIsActive(false);
        setTimeLeft(newMode === 'work' ? workDuration * 60 : breakDuration * 60);
    };

    // Enable editing
    const handleTimeClick = () => {
        if (isActive) return; // Don't edit while running
        setIsEditing(true);
        setEditValue(mode === 'work' ? workDuration : breakDuration);
    };

    // Save new time
    const handleEditSubmit = (e) => {
        e.preventDefault();
        const newMinutes = parseInt(editValue);
        if (newMinutes > 0 && newMinutes <= 180) { // Limit to 3 hours max
            if (mode === 'work') {
                setWorkDuration(newMinutes);
                setTimeLeft(newMinutes * 60);
            } else {
                setBreakDuration(newMinutes);
                setTimeLeft(newMinutes * 60);
            }
        }
        setIsEditing(false);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const totalTime = mode === 'work' ? workDuration * 60 : breakDuration * 60;
    const progress = ((totalTime - timeLeft) / totalTime) * 100;

    return (
        <BentoGridItem className={`p-0 ${className}`}>
            <WidgetHeader title="Focus Timer" icon={Timer} onToggleFocus={onToggleFocus} isFocused={isFocused} />

            <div className="h-full flex flex-col items-center justify-center p-4 relative overflow-hidden">
                {/* Mode Toggles */}
                <div className="flex space-x-2 mb-4 bg-gray-800 p-1 rounded-lg z-10">
                    <button
                        onClick={() => switchMode('work')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${mode === 'work' ? 'bg-primary text-white shadow' : 'text-gray-400 hover:text-white'}`}
                    >
                        Focus
                    </button>
                    <button
                        onClick={() => switchMode('break')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${mode === 'break' ? 'bg-green-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                    >
                        Break
                    </button>
                </div>

                {/* Timer Display (Clickable) */}
                <div className="relative z-10 mb-4 h-16 flex items-center justify-center">
                    {isEditing ? (
                        <form onSubmit={handleEditSubmit} className="flex items-center">
                            <input
                                type="number"
                                autoFocus
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onBlur={handleEditSubmit}
                                className="w-24 bg-gray-700 text-white text-4xl font-mono text-center rounded-lg border border-primary outline-none p-1"
                            />
                            <span className="text-sm text-gray-400 ml-2">min</span>
                        </form>
                    ) : (
                        <div
                            onClick={handleTimeClick}
                            className={`text-5xl font-bold text-white font-mono tracking-wider cursor-pointer hover:text-primary transition-colors ${isActive ? 'cursor-default hover:text-white' : ''}`}
                            title={!isActive ? "Click to edit duration" : ""}
                        >
                            {formatTime(timeLeft)}
                        </div>
                    )}
                </div>

                <p className="text-center text-xs text-gray-500 mb-4 z-10 min-h-[1rem]">
                    {isActive ? 'Running...' : isEditing ? 'Press Enter to save' : 'Click time to edit'}
                </p>

                {/* Controls */}
                <div className="flex space-x-4 z-10">
                    <button
                        onClick={toggleTimer}
                        className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105 ${isActive ? 'bg-yellow-600 hover:bg-yellow-500' : 'bg-primary hover:bg-primary'}`}
                    >
                        {isActive ? <Pause size={20} fill="white" /> : <Play size={20} fill="white" className="ml-1" />}
                    </button>
                    <button
                        onClick={resetTimer}
                        className="w-12 h-12 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center text-gray-300 transition-colors"
                    >
                        <RotateCcw size={20} />
                    </button>
                </div>

                {/* Progress Bar */}
                <div
                    className="absolute bottom-0 left-0 h-1 bg-primary transition-all duration-1000 ease-linear"
                    style={{ width: `${progress}%`, backgroundColor: mode === 'break' ? '#16a34a' : '#2563eb' }}
                />
            </div>
        </BentoGridItem>
    );
};
