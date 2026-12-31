"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { Play } from "lucide-react";
import type { AiLearningsVideo } from "@/lib/videos/ai-learnings";

/** Sent by a card when it starts playing, so every other card stops. */
const PLAY_EVENT = "video-card:play";

/**
 * Vertical video card. The YouTube player loads only after a click, so the page
 * stays light and YouTube's player sets nothing until a visitor asks for it.
 * Only one card plays at a time: a stopped card drops its player and shows its cover.
 */
export function VideoCard({
  video,
  priority = false,
  headingLevel: Heading = "h2",
}: {
  video: AiLearningsVideo;
  priority?: boolean;
  /** Use "h3" where the card sits under a section heading. */
  headingLevel?: "h2" | "h3";
}) {
  const cardId = useId();
  const [playing, setPlaying] = useState(false);
  // Shorts have a 9:16 cover; other videos do not and fall back to the standard one.
  const [cover, setCover] = useState<"oar2" | "hqdefault">("oar2");

  useEffect(() => {
    if (!playing) return;

    function stopWhenAnotherPlays(event: Event) {
      if ((event as CustomEvent<string>).detail !== cardId) {
        setPlaying(false);
      }
    }

    window.addEventListener(PLAY_EVENT, stopWhenAnotherPlays);
    return () => window.removeEventListener(PLAY_EVENT, stopWhenAnotherPlays);
  }, [playing, cardId]);

  function play() {
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: cardId }));
    setPlaying(true);
  }

  return (
    <article className="flex flex-col gap-4">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-2)]">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={play}
            aria-label={`Play video: ${video.title}`}
            className="group absolute inset-0 h-full w-full cursor-pointer"
          >
            <Image
              src={`https://i.ytimg.com/vi/${video.id}/${cover}.jpg`}
              alt={`Thumbnail for the video ${video.title}`}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
              onError={() => setCover("hqdefault")}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
            />
            <span
              aria-hidden
              className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/75 text-white transition-transform group-hover:scale-105 motion-reduce:transition-none"
            >
              <Play size={26} fill="currentColor" className="ml-1" />
            </span>
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Heading className="text-[17px] !font-bold leading-snug tracking-[-0.01em] text-[var(--color-foreground)]">
          {video.title}
        </Heading>
        {video.summary ? (
          <p className="text-[13.5px] leading-relaxed text-[var(--color-secondary)]">{video.summary}</p>
        ) : null}
      </div>
    </article>
  );
}
