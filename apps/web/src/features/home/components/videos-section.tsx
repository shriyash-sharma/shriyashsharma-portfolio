import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/layout/section";
import { VideoCard } from "@/features/videos/components/video-card";
import type { AiLearningsVideo } from "@/lib/videos/ai-learnings";

const HOME_VIDEO_COUNT = 4;

/** Latest AI Learnings videos, with a button to the full /videos page. */
export function VideosSection({ videos }: { videos: AiLearningsVideo[] }) {
  if (videos.length === 0) return null;

  return (
    <Section aria-labelledby="home-videos-heading">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Videos
          </p>
          <h2
            id="home-videos-heading"
            className="mt-3 text-[26px] font-semibold tracking-[-0.03em] text-[var(--color-foreground)] sm:text-[32px]"
          >
            AI explained in about a minute
          </h2>
          <p className="mt-3 text-[14px] leading-[1.7] text-[var(--color-secondary)]">
            I make short cartoon videos in Hinglish that explain one AI idea at a time.
          </p>
        </div>
        <Link
          href="/videos"
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[var(--color-foreground)] px-5 py-2.5 text-[14px] font-semibold text-[var(--color-background)] transition-opacity hover:opacity-90"
        >
          See all videos
          <ArrowRight size={15} aria-hidden />
        </Link>
      </div>

      {/* Swipeable row on small screens, grid from lg up */}
      <ul className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:pb-0">
        {videos.slice(0, HOME_VIDEO_COUNT).map((video) => (
          <li key={video.id} className="w-[230px] shrink-0 snap-start lg:w-auto">
            <VideoCard video={{ ...video, summary: undefined }} headingLevel="h3" />
          </li>
        ))}
      </ul>
    </Section>
  );
}
