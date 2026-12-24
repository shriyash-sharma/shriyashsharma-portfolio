/**
 * Parser for YouTube's public playlist feed (Atom XML, no API key).
 * Kept free of imports so it can run under `node --test`.
 */

export type PlaylistVideo = {
  id: string;
  title: string;
  description: string;
  /** ISO 8601 */
  publishedAt: string;
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

/** Single pass, so `&amp;lt;` becomes `&lt;` and is not decoded twice. */
export function decodeXmlEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, entity: string) => {
    if (!entity.startsWith("#")) {
      return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    }
    const code = /^#x/i.test(entity)
      ? Number.parseInt(entity.slice(2), 16)
      : Number.parseInt(entity.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
  });
}

function tagText(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`));
  return match ? decodeXmlEntities(match[1]).trim() : "";
}

/** Drops trailing hashtags such as `#shorts`, which are noise outside YouTube. */
export function cleanVideoTitle(title: string): string {
  return title.replace(/(?:\s+#[\p{L}\p{N}_]+)+\s*$/u, "").trim();
}

export function parsePlaylistFeed(xml: string): PlaylistVideo[] {
  const seen = new Set<string>();
  const videos: PlaylistVideo[] = [];

  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = tagText(entry, "yt:videoId");
    const title = cleanVideoTitle(tagText(entry, "title"));
    const published = new Date(tagText(entry, "published"));

    // The id ends up in embed URLs, so accept only YouTube's own format.
    if (!/^[\w-]{11}$/.test(id) || !title || Number.isNaN(published.getTime()) || seen.has(id)) {
      continue;
    }
    seen.add(id);
    videos.push({
      id,
      title,
      description: tagText(entry, "media:description"),
      publishedAt: published.toISOString(),
    });
  }

  return videos.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
