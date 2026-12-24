import { test } from "node:test";
import assert from "node:assert/strict";

import {
  cleanVideoTitle,
  decodeXmlEntities,
  parsePlaylistFeed,
} from "../../src/lib/videos/playlist-feed.ts";

const entry = (id: string, title: string, published: string, description = "") => `
 <entry>
  <id>yt:video:${id}</id>
  <yt:videoId>${id}</yt:videoId>
  <title>${title}</title>
  <published>${published}</published>
  <media:group>
   <media:title>${title}</media:title>
   <media:description>${description}</media:description>
  </media:group>
 </entry>`;

const feed = (...entries: string[]) =>
  `<?xml version="1.0"?><feed><title>Playlist</title><published>2026-01-01T00:00:00+00:00</published>${entries.join("")}</feed>`;

test("reads videos newest first and ignores the playlist's own title", () => {
  const videos = parsePlaylistFeed(
    feed(
      entry("aaaaaaaaaaa", "Old", "2026-01-01T00:00:00+00:00"),
      entry("bbbbbbbbbbb", "New #shorts", "2026-02-01T00:00:00+00:00", "Line 1\nLine 2")
    )
  );
  assert.deepEqual(videos, [
    { id: "bbbbbbbbbbb", title: "New", description: "Line 1\nLine 2", publishedAt: "2026-02-01T00:00:00.000Z" },
    { id: "aaaaaaaaaaa", title: "Old", description: "", publishedAt: "2026-01-01T00:00:00.000Z" },
  ]);
});

test("skips malformed ids, missing titles, bad dates and duplicates", () => {
  const videos = parsePlaylistFeed(
    feed(
      entry("bad/id?x=1", "Bad id", "2026-01-01T00:00:00+00:00"),
      entry("ccccccccccc", "", "2026-01-01T00:00:00+00:00"),
      entry("ddddddddddd", "Bad date", "soon"),
      entry("eeeeeeeeeee", "Kept", "2026-01-01T00:00:00+00:00"),
      entry("eeeeeeeeeee", "Kept again", "2026-01-01T00:00:00+00:00")
    )
  );
  assert.deepEqual(videos.map((video) => video.title), ["Kept"]);
});

test("returns nothing for a page that is not a feed", () => {
  assert.deepEqual(parsePlaylistFeed("<html><body>Error</body></html>"), []);
});

test("decodes entities once", () => {
  assert.equal(decodeXmlEntities("RAG &amp; Agents &#39;26 &#x1F602; &amp;lt;b&amp;gt;"), "RAG & Agents '26 😂 &lt;b&gt;");
});

test("removes only trailing hashtags from titles", () => {
  assert.equal(cleanVideoTitle("What is RAG? #shorts #AI"), "What is RAG?");
  assert.equal(cleanVideoTitle("C# and AI"), "C# and AI");
  assert.equal(cleanVideoTitle("The #1 mistake in RAG"), "The #1 mistake in RAG");
});
