import { test } from "node:test";
import assert from "node:assert/strict";

import {
  buildBooleanSearch,
  fromSearchParams,
  parseTerms,
  quoteTerm,
  toSearchParams,
  type BooleanSearchInput,
} from "../../src/lib/tools/boolean-search.ts";

const input: BooleanSearchInput = {
  titles: ["Software Engineer", "Developer"],
  mustHave: ["React", "Node.js"],
  niceToHave: ["AWS", "GCP"],
  locations: ["Pune", "Bengaluru"],
  exclude: ["intern", "fresher"],
  platform: "linkedin",
};

test("parseTerms splits, trims, strips quotes and dedupes", () => {
  assert.deepEqual(parseTerms(' React, "Node.js"\nreact ;  AWS ,, '), ["React", "Node.js", "AWS"]);
  assert.deepEqual(parseTerms(""), []);
});

test("quoteTerm quotes phrases and dotted terms only", () => {
  assert.equal(quoteTerm("React"), "React");
  assert.equal(quoteTerm("Software Engineer"), '"Software Engineer"');
  assert.equal(quoteTerm("Node.js"), '"Node.js"');
  assert.equal(quoteTerm("C++"), "C++");
});

test("LinkedIn search uses AND, OR, NOT and brackets", () => {
  const r = buildBooleanSearch(input);
  assert.equal(
    r.query,
    '("Software Engineer" OR Developer) AND React AND "Node.js" AND (AWS OR GCP) AND (Pune OR Bengaluru) NOT (intern OR fresher)'
  );
  assert.ok(r.searchUrl?.startsWith("https://www.linkedin.com/search/results/people/?keywords="));
  assert.deepEqual(r.warnings, []);
});

test("Google X-ray adds site: and uses minus for exclusions", () => {
  const r = buildBooleanSearch({ ...input, platform: "google-linkedin" });
  assert.equal(
    r.query,
    'site:linkedin.com/in ("Software Engineer" OR Developer) React "Node.js" (AWS OR GCP) (Pune OR Bengaluru) -intern -fresher'
  );
  assert.ok(r.searchUrl?.startsWith("https://www.google.com/search?q=site%3Alinkedin.com%2Fin"));
  const gh = buildBooleanSearch({ ...input, platform: "google-github" });
  assert.ok(gh.query.startsWith("site:github.com "));
});

test("job boards get a string but no URL", () => {
  const r = buildBooleanSearch({ ...input, platform: "job-board" });
  assert.ok(r.query.includes(" AND "));
  assert.equal(r.searchUrl, null);
});

test("single terms need no brackets", () => {
  const r = buildBooleanSearch({ ...input, titles: ["Recruiter"], niceToHave: [], locations: [], exclude: ["intern"] });
  assert.equal(r.query, 'Recruiter AND React AND "Node.js" NOT intern');
});

test("empty input asks for criteria and builds nothing", () => {
  const r = buildBooleanSearch({ titles: [], mustHave: [], niceToHave: [], locations: [], exclude: ["intern"], platform: "linkedin" });
  assert.equal(r.query, "");
  assert.equal(r.searchUrl, null);
  assert.equal(r.warnings.length, 1);
});

test("Google warns past 32 words", () => {
  const many = Array.from({ length: 40 }, (_, i) => `skill${i}`);
  const r = buildBooleanSearch({ ...input, niceToHave: many, platform: "google-linkedin" });
  assert.ok(r.termCount > 32);
  assert.ok(r.warnings.some((w) => w.includes("32")));
});

test("state survives a round trip through URL params", () => {
  const params = toSearchParams(input);
  assert.deepEqual(fromSearchParams(new URLSearchParams(params.toString())), input);
  assert.equal(fromSearchParams(new URLSearchParams("utm_source=x")), null);
  assert.equal(fromSearchParams(new URLSearchParams("t=Dev&p=evil"))?.platform, "linkedin");
});
