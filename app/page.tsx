import { MusicPlayer } from "@/features/music/component/music-player";

export default function Home() {
  return (
    <>
      <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center">
        <MusicPlayer/>
      </div>
    </>
  )
}