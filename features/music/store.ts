import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MOCK_TRACKS, Track } from "./service";

interface PlayState {
    tracks: Track[]; // Renamed to plural for clarity
    currentTrack: Track | null;
    isPlaying: boolean; // Standardized to camelCase
    volume: number;
    setCurrentTrack: (track: Track) => void;
    togglePlay: () => void; // Fixed "toogle" typo
    setIsPlaying: (isPlaying: boolean) => void;
    setVolume: (volume: number) => void;
    nextTrack: () => void;
    prevTrack: () => void;
}

export const usePlayerStore = create<PlayState>()(
    persist(
        (set, get) => ({
            tracks: MOCK_TRACKS,
            currentTrack: null,
            isPlaying: false,
            volume: 50,
            setCurrentTrack: (track) => set({ currentTrack: track, isPlaying: true }),
            togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
            setIsPlaying: (isPlaying) => set({ isPlaying }),
            setVolume: (volume) => set({ volume }),
            nextTrack: () => {
                const { currentTrack, tracks } = get();
                if (!currentTrack) return;
                const currentTrackIndex = tracks.findIndex((t) => t.id === currentTrack.id);
                const nextTrackIndex = (currentTrackIndex + 1) % tracks.length;
                set({ currentTrack: tracks[nextTrackIndex], isPlaying: true });
            }, // Fixed syntax error here
            prevTrack: () => {
                const { currentTrack, tracks } = get();
                if (!currentTrack ) return;
                const currentTrackIndex = tracks.findIndex((t) => t.id === currentTrack.id);
                // Ensures the index wraps around correctly even with negative numbers
                const prevTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
                set({ currentTrack: tracks[prevTrackIndex], isPlaying: true });
            }
        }),
        {
            name: "music-player-storage",
            partialize: (state) => ({ volume: state.volume }) // Only persists volume
        }
    )
);