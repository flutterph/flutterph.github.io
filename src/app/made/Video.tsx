"use client";
import { useState } from "react";

export function Video({ id }: { id: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="w-full max-w-64 justify-self-center text-center">
      <div className="aspect-[9/16] overflow-hidden rounded-xl bg-ink-soft text-white">
        {playing ? (
          <iframe
            title="App preview"
            allow="autoplay; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            className="size-full"
            src={"https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1"}
          />
        ) : (
          <button
            type="button"
            className="grid size-full cursor-pointer place-content-center gap-3"
            onClick={() => setPlaying(true)}
          >
            <span aria-hidden="true" className="text-3xl">
              ▶
            </span>
            Play app preview
          </button>
        )}
      </div>
      <a
        className="mt-2 inline-block text-sm underline"
        href={"https://www.youtube.com/watch?v=" + id}
        target="_blank"
        rel="noreferrer"
      >
        Watch on YouTube ↗
      </a>
    </div>
  );
}
