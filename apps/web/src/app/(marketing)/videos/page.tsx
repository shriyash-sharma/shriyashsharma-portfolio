import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { VideoCard } from "@/features/videos/components/video-card";
import { breadcrumbJsonLd, videoObjectJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { AI_LEARNINGS_PLAYLIST_URL, getAiLearningsVideos } from "@/lib/videos/ai-learnings";

export const metadata: Metadata = pageMetadata("videos");

export default async function VideosPage() {
  const videos = await getAiLearningsVideos();

  return (
    <>
      <JsonLdScript
        data={[
          ...videos.map((video) =>
            videoObjectJsonLd({
              id: video.id,
              title: video.title,
              description: video.summary ?? video.title,
              publishedAt: video.publishedAt,
            })
          ),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Videos", path: "/videos" },
          ]),
        ]}
      />
      <PageShell>
        <Section>
          <header className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Videos
            </p>
            <h1 className="mt-3 text-[36px] font-semibold tracking-[-0.05em] text-[var(--color-foreground)] sm:text-[46px]">
              AI explained in about a minute
            </h1>
            <p className="mt-4 text-[15px] leading-8 text-[var(--color-secondary)]">
              Short cartoon videos in Hinglish that explain one AI idea at a time, for people who are
              new to the topic. Each one uses an everyday example instead of jargon.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={AI_LEARNINGS_PLAYLIST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-5 py-2.5 text-[14px] font-semibold text-[var(--color-background)] transition-opacity hover:opacity-90"
              >
                Watch on YouTube
                <ArrowUpRight size={15} aria-hidden />
              </a>
              <Link
                href="/ai-lab"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] px-5 py-2.5 text-[14px] font-semibold text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-surface-2)]"
              >
                Try it yourself in the AI Lab
                <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
          </header>

          <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {videos.map((video, index) => (
              <li key={video.id} className="max-w-[340px]">
                <VideoCard video={video} priority={index === 0} />
              </li>
            ))}
          </ul>
        </Section>
      </PageShell>
    </>
  );
}
