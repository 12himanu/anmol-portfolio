"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { VideoAsset } from "@/types";

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/**
 * Minimal cinematic player for self-hosted MP4s.
 * Custom controls (play, scrub, time, mute, fullscreen) that hide while watching,
 * keyboard shortcuts (Space/K, ←/→, M, F) and native fallback semantics.
 */
export default function VideoPlayer({ video, title, autoPlay = true }: { video: VideoAsset; title: string; autoPlay?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<number>(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [muted, setMuted] = useState(false);
  const [idle, setIdle] = useState(false);
  const [waiting, setWaiting] = useState(true);

  const toggle = useCallback(() => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }, []);

  const seek = (t: number) => {
    const v = ref.current;
    if (v) v.currentTime = Math.max(0, Math.min(v.duration || 0, t));
  };

  const fullscreen = () => {
    const el = wrap.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
    else (ref.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void })?.webkitEnterFullscreen?.(); // iOS
  };

  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setIdle(true), 2200);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (v && autoPlay) v.play().catch(() => setPlaying(false));
    wake();
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT" && e.key !== " ") return;
      const vid = ref.current;
      if (!vid) return;
      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        toggle();
      }
      else if (e.key === "ArrowRight") seek(vid.currentTime + 5);
      else if (e.key === "ArrowLeft") seek(vid.currentTime - 5);
      else if (e.key === "m") {
        vid.muted = !vid.muted;
        setMuted(vid.muted);
      }
      else if (e.key === "f") fullscreen();
      else return;
      wake();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(hideTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pct = duration ? (time / duration) * 100 : 0;
  const hideUi = idle && playing;

  return (
    <div
      ref={wrap}
      className={`group/player relative h-full w-full bg-ink ${hideUi ? "cursor-none" : ""}`}
      onMouseMove={wake}
      onTouchStart={wake}
    >
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-contain"
        src={video.src}
        poster={video.poster.src}
        playsInline
        preload="auto"
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => {
          setPlaying(false);
          setIdle(false);
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onProgress={(e) => {
          const b = e.currentTarget.buffered;
          if (b.length && e.currentTarget.duration) setBuffered((b.end(b.length - 1) / e.currentTarget.duration) * 100);
        }}
        onEnded={() => setIdle(false)}
        aria-label={title}
      />

      {/* Loading ring / big play */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        {waiting && playing ? (
          <span className="h-12 w-12 animate-spin rounded-full border border-paper/20 border-t-paper" aria-hidden />
        ) : (
          !playing && (
            <span className="flex h-20 w-20 items-center justify-center rounded-full border border-paper/50 bg-ink/30 backdrop-blur-sm md:h-24 md:w-24" aria-hidden>
              <svg width="20" height="24" viewBox="0 0 22 26" fill="currentColor"><path d="M22 13L0 25.9V0.1L22 13Z" /></svg>
            </span>
          )
        )}
      </div>

      {/* Controls */}
      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent px-4 pb-3 pt-16 transition-opacity duration-500 md:px-6 md:pb-5 ${hideUi ? "opacity-0" : "opacity-100"}`}
      >
        <div className="relative h-4">
          <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-paper/15">
            <div className="absolute inset-y-0 left-0 bg-paper/25" style={{ width: `${buffered}%` }} />
            <div className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${pct}%` }} />
          </div>
          <span
            className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent opacity-0 transition-opacity group-hover/player:opacity-100"
            style={{ left: `${pct}%` }}
            aria-hidden
          />
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={time}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>
        <div className="mt-2 flex items-center gap-4 text-sm">
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="flex h-9 w-9 items-center justify-center">
            {playing ? (
              <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor"><rect width="4" height="16" /><rect x="10" width="4" height="16" /></svg>
            ) : (
              <svg width="14" height="16" viewBox="0 0 22 26" fill="currentColor"><path d="M22 13L0 25.9V0.1L22 13Z" /></svg>
            )}
          </button>
          <span className="tabular-nums text-paper/70">
            {fmt(time)} <span className="text-paper/30">/</span> {fmt(duration)}
          </span>
          <span className="eyebrow ml-2 hidden truncate text-[0.6rem] text-paper/50 sm:block">{title}</span>
          <span className="flex-1" />
          <button
            type="button"
            onClick={() => {
              const v = ref.current;
              if (!v) return;
              v.muted = !v.muted;
              setMuted(v.muted);
            }}
            aria-label={muted ? "Unmute" : "Mute"}
            className="eyebrow text-[0.6rem] text-paper/70 hover:text-paper"
          >
            {muted ? "Sound off" : "Sound on"}
          </button>
          <button type="button" onClick={fullscreen} aria-label="Fullscreen" className="flex h-9 w-9 items-center justify-center text-paper/80 hover:text-paper">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M1 5V1h4M11 1h4v4M15 11v4h-4M5 15H1v-4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
