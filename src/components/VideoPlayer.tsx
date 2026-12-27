interface VideoPlayerProps {
  playbackUrl: string;
  isLive?: boolean;
}

export function VideoPlayer({ playbackUrl, isLive = true }: VideoPlayerProps) {
  return (
    <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 flex items-center justify-center">
      <video
        src={playbackUrl}
        controls
        autoPlay
        muted
        playsInline
        className="w-full h-full object-cover"
      />
      {isLive && (
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-red-600 text-white text-[11px] font-black uppercase tracking-wider">
          LIVE
        </span>
      )}
    </div>
  );
}
