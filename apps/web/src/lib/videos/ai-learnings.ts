import { parsePlaylistFeed, type PlaylistVideo } from "@/lib/videos/playlist-feed";

const AI_LEARNINGS_PLAYLIST_ID = "PLF6oAQlN2DPM";
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${AI_LEARNINGS_PLAYLIST_ID}`;
const REVALIDATE_SECONDS = 3600;

export const AI_LEARNINGS_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${AI_LEARNINGS_PLAYLIST_ID}`;

/**
 * Optional English summaries, keyed by YouTube video id. New videos appear on
 * the page without one; add an entry here to give visitors more context.
 */
const SUMMARIES: Record<string, string> = {
  wWw8czr8f_g:
    "How ChatGPT picks its next word: words become numbers, attention finds which words matter to each other, and the model predicts what comes next.",
};

/** Shown if YouTube's feed cannot be reached, so the page is never empty. */
const FALLBACK_VIDEOS: PlaylistVideo[] = [
  {
    id: "wWw8czr8f_g",
    title: "ChatGPT ko agla word kaise pata chalta hai? 😂 Transformer in Hinglish",
    description: "",
    publishedAt: "2026-12-24T12:53:11.000Z",
  },
];

export type AiLearningsVideo = {
  id: string;
  title: string;
  summary?: string;
  publishedAt: string;
};

export async function getAiLearningsVideos(): Promise<AiLearningsVideo[]> {
  let videos: PlaylistVideo[] = [];
  try {
    const response = await fetch(FEED_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) {
      videos = parsePlaylistFeed(await response.text());
    }
  } catch {
    // Network error or timeout: use the fallback below.
  }

  return (videos.length > 0 ? videos : FALLBACK_VIDEOS).map((video) => ({
    id: video.id,
    title: video.title,
    // The first line of the YouTube description stands in until a summary is added.
    summary: SUMMARIES[video.id] ?? (video.description.split("\n")[0].trim() || undefined),
    publishedAt: video.publishedAt,
  }));
}
