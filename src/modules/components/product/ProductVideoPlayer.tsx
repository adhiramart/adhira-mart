"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryExternalVideoItem, GalleryVideoItem } from "./productMedia";
import { shopifyImageUrl } from "@/lib/image-loader";

/** Cover image width: sharp in the largest player (lightbox, ~850px) without the full-size file. */
const POSTER_WIDTH = 1000;

/** Fired when any product video starts, so every other one pauses (only one plays at a time). */
const PLAY_EVENT = "adhira:product-video-play";

/** Selector for the player's control bar: dragging there must not swipe the carousel / lightbox. */
export const VIDEO_CONTROLS_SELECTOR = "[data-video-controls]";

interface ProductVideoPlayerProps {
  video: GalleryVideoItem;
  productTitle: string;
  /** When false (e.g. its slide is off-screen) the video is paused. */
  isActive?: boolean;
  className?: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function PlayIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 001.5.86l11-6.86a1 1 0 000-1.72l-11-6.86A1 1 0 008 5.14z" />
    </svg>
  );
}

function PauseIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

function VolumeIcon({ muted, className = "w-5 h-5" }: { muted: boolean; className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true">
      <path strokeLinejoin="round" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      {muted ? (
        <path strokeLinecap="round" d="M16 9.5l5 5m0-5l-5 5" />
      ) : (
        <path strokeLinecap="round" d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11" />
      )}
    </svg>
  );
}

export default function ProductVideoPlayer({
  video,
  productTitle,
  isActive = true,
  className = "",
}: ProductVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const lastPointerType = useRef<string>("mouse");

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const label = video.alt || `${productTitle} video`;

  // Paint the progress fill straight onto the DOM so it moves smoothly (60fps)
  // without re-rendering the component every frame.
  const paintProgress = useCallback(() => {
    const v = videoRef.current;
    const fill = fillRef.current;
    if (!v || !fill) return;
    const ratio = v.duration > 0 ? Math.min(1, v.currentTime / v.duration) : 0;
    fill.style.width = `${ratio * 100}%`;
  }, []);

  // Smooth progress while playing
  useEffect(() => {
    if (!isPlaying) return;
    let frame = 0;
    const loop = () => {
      paintProgress();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, paintProgress]);

  // Pause when this video's slide is no longer the visible one
  useEffect(() => {
    if (!isActive) videoRef.current?.pause();
  }, [isActive]);

  // Only one product video plays at a time
  useEffect(() => {
    const onOtherVideoPlay = (event: Event) => {
      const v = videoRef.current;
      if (v && (event as CustomEvent<HTMLVideoElement>).detail !== v) v.pause();
    };
    document.addEventListener(PLAY_EVENT, onOtherVideoPlay);
    return () => document.removeEventListener(PLAY_EVENT, onOtherVideoPlay);
  }, []);

  // Start muted (React doesn't reliably apply the `muted` attribute on first render)
  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.muted = true;
      v.defaultMuted = true;
    }
  }, []);

  // On server-rendered pages the browser can read the video's length before React
  // attaches onLoadedMetadata, so pick it up once after mount.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || v.readyState < 1) return;
    const frame = requestAnimationFrame(() => setDuration(v.duration));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  /** Show the controls, then fade them out after a moment of no interaction. */
  const revealControls = useCallback(() => {
    setControlsVisible(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setControlsVisible(false), 2500);
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    revealControls();
    if (v.paused || v.ended) {
      v.play().catch(() => {
        /* playback blocked or interrupted — the UI stays in the paused state */
      });
    } else {
      v.pause();
    }
  }, [revealControls]);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    revealControls();
    v.muted = !v.muted;
  }, [revealControls]);

  const seekToRatio = useCallback(
    (ratio: number) => {
      const v = videoRef.current;
      if (!v || !(v.duration > 0)) return;
      v.currentTime = Math.min(Math.max(ratio, 0), 1) * v.duration;
      setCurrentTime(v.currentTime);
      paintProgress();
    },
    [paintProgress]
  );

  const ratioFromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return (clientX - rect.left) / rect.width;
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsScrubbing(true);
    revealControls();
    seekToRatio(ratioFromPointer(e.clientX));
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    seekToRatio(ratioFromPointer(e.clientX));
  };

  const endScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsScrubbing(false);
    revealControls();
  };

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !(v.duration > 0)) return;
    const step = 5;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = v.currentTime + step;
    else if (e.key === "ArrowLeft") next = v.currentTime - step;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = v.duration;
    if (next !== null) {
      e.preventDefault();
      e.stopPropagation(); // don't also change the gallery image
      seekToRatio(next / v.duration);
      revealControls();
    }
  };

  const showControls = !isPlaying || controlsVisible || isScrubbing;

  /** Tap on the picture: on touch screens the first tap only brings the controls back. */
  const handleVideoClick = () => {
    if (lastPointerType.current !== "mouse" && isPlaying && !controlsVisible) {
      revealControls();
      return;
    }
    togglePlay();
  };

  return (
    <div
      className={`relative w-full h-full bg-[#14100D] overflow-hidden select-none ${className}`}
      onPointerDown={(e) => {
        lastPointerType.current = e.pointerType;
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") revealControls();
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-contain"
        poster={video.poster ? shopifyImageUrl(video.poster, POSTER_WIDTH) : undefined}
        playsInline
        muted
        preload={isActive ? "metadata" : "none"}
        aria-label={label}
        onClick={handleVideoClick}
        onPlay={() => {
          setIsPlaying(true);
          setHasEnded(false);
          revealControls();
          document.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: videoRef.current }));
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setHasEnded(true);
        }}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        onCanPlay={() => setIsBuffering(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
          if (!isPlaying) paintProgress();
        }}
        onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
      >
        {video.sources.map((source) => (
          <source key={source.url} src={source.url} type={source.mimeType} />
        ))}
      </video>

      {/* Big centre play / replay button while paused */}
      {!isPlaying && !isBuffering && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={hasEnded ? "Replay video" : "Play video"}
          className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-black/55 hover:bg-black/70 text-white flex items-center justify-center shadow-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          {hasEnded ? (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.75h3.75" />
            </svg>
          ) : (
            <PlayIcon className="w-7 h-7 ml-1" />
          )}
        </button>
      )}

      {/* Buffering spinner */}
      {isBuffering && (
        <div className="absolute inset-0 m-auto w-12 h-12 pointer-events-none" aria-hidden="true">
          <svg className="w-12 h-12 animate-spin text-white/90" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      )}

      {/* Control bar: progress, play/pause, time, mute */}
      <div
        data-video-controls=""
        className={`absolute inset-x-0 bottom-0 px-3 pb-2.5 pt-10 bg-linear-to-t from-black/75 via-black/35 to-transparent transition-opacity duration-300 ${
          showControls ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Progress bar (tap or drag to seek) */}
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Video progress"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration) || 0}
          aria-valuenow={Math.round(currentTime)}
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={endScrub}
          onPointerCancel={endScrub}
          onKeyDown={handleTrackKeyDown}
          className="group/track relative w-full py-2.5 cursor-pointer touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded"
        >
          <div className="relative h-1 group-hover/track:h-1.5 rounded-full bg-white/30 transition-[height] duration-150">
            <div ref={fillRef} className="absolute inset-y-0 left-0 w-0 rounded-full bg-[#E5AD80]">
              <span
                className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow transition-transform ${
                  isScrubbing ? "scale-110" : "scale-90 group-hover/track:scale-100"
                }`}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-white">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause video" : "Play video"}
            className="w-9 h-9 -ml-1.5 flex items-center justify-center rounded-full hover:bg-white/15 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>

          <span className="text-[11px] sm:text-xs font-medium tabular-nums text-white/90">
            {formatTime(currentTime)}
            {duration > 0 && <span className="text-white/60"> / {formatTime(duration)}</span>}
          </span>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute video" : "Mute video"}
            aria-pressed={isMuted}
            className="ml-auto w-9 h-9 -mr-1.5 flex items-center justify-center rounded-full hover:bg-white/15 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <VolumeIcon muted={isMuted} />
          </button>
        </div>
      </div>
    </div>
  );
}

/** YouTube / Vimeo videos added to the product in Shopify: shown with the host's own player. */
export function ProductExternalVideo({
  video,
  productTitle,
  className = "",
}: {
  video: GalleryExternalVideoItem;
  productTitle: string;
  className?: string;
}) {
  return (
    <div className={`relative w-full h-full bg-[#14100D] overflow-hidden ${className}`}>
      <iframe
        src={video.embedUrl}
        title={video.alt || `${productTitle} video`}
        className="absolute inset-0 w-full h-full border-0"
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
