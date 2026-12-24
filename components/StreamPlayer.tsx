"use client";

import { useEffect, useRef, useState } from "react";
import type Hls from "hls.js";

export function StreamPlayer({ url, position = 0, onCheckpoint }: {
  url: string; position?: number; onCheckpoint?: (seconds: number, watched: boolean) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const last = useRef(position);
  const resumed = useRef(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const video = videoRef.current!;
    let active = true;
    let hls: Hls | undefined;
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = url;
    } else {
      import("hls.js").then(({ default: Hls }) => {
        if (!active) return;
        if (!Hls.isSupported()) return setFailed(true);
        hls = new Hls();
        hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) setFailed(true); });
        hls.loadSource(url);
        hls.attachMedia(video);
      }).catch(() => { if (active) setFailed(true); });
    }
    return () => {
      active = false;
      hls?.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [url]);

  function checkpoint(video: HTMLVideoElement, force = false) {
    const seconds = Math.floor(video.currentTime);
    if (seconds > 0 && (force || seconds >= last.current + 10)) {
      last.current = seconds;
      onCheckpoint?.(seconds, video.ended);
    }
  }

  return (
    <div className="ipc-stream">
      <video controls playsInline preload="metadata" ref={videoRef} onError={() => setFailed(true)}
        onLoadedMetadata={({ currentTarget: video }) => {
          if (!resumed.current && position && position < video.duration) video.currentTime = position;
          resumed.current = true;
        }}
        onTimeUpdate={event => checkpoint(event.currentTarget)}
        onPause={event => checkpoint(event.currentTarget, true)}
        onEnded={event => checkpoint(event.currentTarget, true)} />
      {failed && <p role="alert">No pudimos cargar el video. Recarga la página para volver a intentarlo.</p>}
    </div>
  );
}
