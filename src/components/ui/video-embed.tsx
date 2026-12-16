"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  /** The id from the YouTube link, e.g. "rcw0LBLzH6w" */
  youtubeId: string;
  title: string;
  /** Accessible label for the play button, e.g. "Play video: Vendor highlights" */
  playLabel: string;
  className?: string;
};

/**
 * A YouTube video that loads only when someone presses play.
 * Until then it is just a thumbnail, so the page stays fast and no YouTube
 * cookies are set. Plays from youtube-nocookie.com (privacy-enhanced mode).
 */
export function VideoEmbed({ youtubeId, title, playLabel, className = "" }: Props) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={`relative aspect-video w-full overflow-hidden rounded-[var(--radius-card)] bg-night shadow-card ${className}`}>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={playLabel}
          className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:[outline-offset:-6px] focus-visible:[outline-color:var(--color-marigold)]"
        >
          <Image
            src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
            alt=""
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-night/25 transition-colors group-hover:bg-night/10" />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-marigold text-night shadow-float transition-transform group-hover:scale-105"
          >
            <svg viewBox="0 0 24 24" className="ml-1 h-9 w-9" fill="currentColor">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
