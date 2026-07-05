'use client'

import { useRef, useState, useEffect } from "react";
import {
    Play, Pause, SkipForward, SkipBack,
    Volume2, VolumeX, Music, Disc
} from "lucide-react";
import { usePlayerStore } from "../store";

export function MusicPlayer() {
    const {
        tracks, currentTrack, isPlaying, volume,
        setCurrentTrack, togglePlay, setIsPlaying, nextTrack,
        prevTrack, setVolume
    } = usePlayerStore();

    const audioRef = useRef<HTMLAudioElement>(null);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    // 1. Sync Play/Pause and Track changes safely
    useEffect(() => {
        if (!audioRef.current) return;

        if (isPlaying && currentTrack) {
            audioRef.current.play().catch((err) => {
                console.log("Playback interrupted or blocked by browser auto-play policies:", err);
            });
        } else {
            audioRef.current.pause();
        }
    }, [isPlaying, currentTrack]);

    // 2. Sync volume slider changes and normalize values safely
    // FIXES: Runtime IndexSizeError (volume provided 50 is outside range [0, 1])
    useEffect(() => {
        if (audioRef.current) {
            const normalizedVolume = volume > 1 ? volume / 100 : volume;
            audioRef.current.volume = Math.max(0, Math.min(1, normalizedVolume)); // Double check it stays inside [0, 1]
        }
    }, [volume]);

    // 3. Helper to format seconds into MM:SS
    const formatTime = (timeInSeconds: number) => {
        if (isNaN(timeInSeconds) || !isFinite(timeInSeconds)) return "0:00";
        const mins = Math.floor(timeInSeconds / 60);
        const secs = Math.floor(timeInSeconds % 60);
        return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
    };

    // 4. Handle timeline scrubbing clicks
    const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!audioRef.current || !duration) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        const newTime = (clickX / width) * duration;
        
        audioRef.current.currentTime = newTime;
        setCurrentTime(newTime);
        setProgress((newTime / duration) * 100);
    };

    // Keep progress bar in sync with actual hardware ticks
    const handleTimeUpdate = () => {
        if (!audioRef.current) return;
        const current = audioRef.current.currentTime;
        const total = audioRef.current.duration || 0;
        setCurrentTime(current);
        setDuration(total);
        if (total > 0) {
            setProgress((current / total) * 100);
        }
    };

    const handleLoadedMetadata = () => {
        if (!audioRef.current) return;
        setDuration(audioRef.current.duration || 0);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 selection:bg-indigo-500/30">

            {/* Main Player Container */}
            <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-indigo-500/20 rounded-3xl p-6 shadow-2xl shadow-indigo-950/40 flex flex-col gap-6">

                {/* Header */}
                <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-indigo-400 uppercase">
                    <span>Now Playing</span>
                    <Disc className={`w-4 h-4 text-indigo-400 ${isPlaying ? 'animate-spin [animation-duration:8s]' : ''}`} />
                </div>

                {/* Album Art / Display */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-lg shadow-black/50 group border border-slate-800">
                    {currentTrack ? (
                        <img
                            src={currentTrack.albumArt}
                            alt={currentTrack.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-indigo-950 to-slate-900 flex flex-col items-center justify-center gap-3">
                            <div className="p-4 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse">
                                <Music className="w-10 h-10" />
                            </div>
                            <span className="text-xs text-slate-400 font-medium">Select a track below</span>
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Track Info */}
                <div className="text-center h-14 flex flex-col justify-center">
                    <h2 className="text-xl font-bold truncate tracking-tight text-white px-2">
                        {currentTrack ? currentTrack.title : "No Track Selected"}
                    </h2>
                    <p className="text-sm font-medium text-indigo-400/80 mt-1 truncate px-4">
                        {currentTrack ? currentTrack.artist : "—"}
                    </p>
                </div>

                {/* Progress Bar Area */}
                <div className="flex flex-col gap-2">
                    <div 
                        onClick={handleProgressClick}
                        className="relative w-full h-1.5 bg-slate-800 rounded-full overflow-hidden cursor-pointer group"
                    >
                        <div
                            className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.6)] transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-xs font-medium text-slate-400 tracking-wide px-0.5">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>
                </div>

                {/* Controls Area */}
                <div className="flex flex-col gap-5 items-center">
                    <div className="flex items-center justify-center gap-6">
                        <button
                            onClick={prevTrack}
                            disabled={!currentTrack} 
                            className="p-3 text-slate-400 hover:text-indigo-400 transition-colors disabled:opacity-30 disabled:pointer-events-none"
                        >
                            <SkipBack className="w-6 h-6 fill-current" />
                        </button>

                        <button
                            onClick={togglePlay}
                            disabled={!currentTrack}
                            className="p-5 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-full transition-transform active:scale-95 hover:scale-105 shadow-xl shadow-indigo-600/30 border border-indigo-400/30 disabled:opacity-40 disabled:pointer-events-none group"
                        >
                            {isPlaying ? (
                                <Pause className="w-7 h-7 fill-current" />
                            ) : (
                                <Play className="w-7 h-7 fill-current translate-x-0.5" />
                            )}
                        </button>

                        <button
                            onClick={nextTrack}
                            disabled={!currentTrack}
                            className="p-3 text-slate-400 hover:text-indigo-400 transition-colors disabled:opacity-30 disabled:pointer-events-none"
                        >
                            <SkipForward className="w-6 h-6 fill-current" />
                        </button>
                    </div>

                    {/* Volume Slider row */}
                    <div className="flex items-center gap-3 w-3/4 mx-auto text-slate-400">
                        <button
                            onClick={() => setVolume(volume === 0 ? (volume > 1 ? 50 : 0.5) : 0)}
                            className="hover:text-indigo-400 transition-colors"
                        >
                            {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                        <input
                            type="range"
                            min="0"
                            max={volume > 1 ? "100" : "1"}
                            step={volume > 1 ? "1" : "0.01"}
                            value={volume}
                            onChange={(e) => setVolume(parseFloat(e.target.value))}
                            className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 transition-colors"
                        />
                    </div>
                </div>
                
                {/* Playlist Tracklist Selection Grid */}
                <div className="mt-4 pt-4 border-t border-slate-800">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-1">Tracklist</h3>
                    <div className="flex flex-col gap-1 max-h-40 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                        {tracks?.map((item) => {
                            const isSelected = currentTrack?.id === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => setCurrentTrack(item)}
                                    className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-all duration-200 group ${
                                        isSelected
                                            ? 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-300'
                                            : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 border border-transparent'
                                    }`}
                                >
                                    <img src={item.albumArt} alt="" className="w-9 h-9 rounded-lg object-cover border border-slate-700" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold truncate text-slate-200 group-hover:text-indigo-300 transition-colors">
                                            {item.title}
                                        </p>
                                        <p className="text-xs truncate text-slate-400">{item.artist}</p>
                                    </div>
                                    {isSelected && isPlaying && (
                                        <span className="flex h-2 w-2 relative">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

            </div>

            {/* Hidden HTML5 Core Audio Interface Node */}
            <audio 
                ref={audioRef} 
                src={currentTrack?.audioUrl || undefined} 
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={nextTrack}
            />
        </div>
    );
}