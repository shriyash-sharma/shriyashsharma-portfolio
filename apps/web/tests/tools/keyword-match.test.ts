import { test } from "node:test";
import assert from "node:assert/strict";

import {
  extractKeywords,
  matchResumeToJd,
  pickJdKeywords,
  scoreBand,
  tokenize,
} from "../../src/lib/tools/keyword-match.ts";

const JD = `
We are hiring a Senior Frontend Engineer. You will build our product with React,
TypeScript and Next.js. Strong experience with React and TypeScript is required.
Experience with Node.js, GraphQL and AWS is a plus. You should know CI/CD, unit testing
and Docker. Machine learning experience is a bonus. Work closely with design in Figma.
`;

const RESUME = `
Frontend engineer, 6 years. Built dashboards in ReactJS and TS with Next.js.
Wrote REST APIs in NodeJS. Set up CI-CD pipelines and unit testing with Jest.
`;

test("tokenize keeps tech tokens like c++, c#, ci/cd and node.js", () => {
  assert.deepEqual(tokenize("C++, C# and CI/CD with Node.js."), ["c++", "c#", "and", "ci/cd", "with", "node.js"]);
});

test("synonyms merge into one keyword", () => {
  const k = extractKeywords("ReactJS, React.js and React. JS and TS. Postgres. k8s.");
  assert.equal(k.get("react"), 3);
  assert.equal(k.get("javascript"), 1);
  assert.equal(k.get("typescript"), 1);
  assert.equal(k.get("postgresql"), 1);
  assert.equal(k.get("kubernetes"), 1);
});

test("phrases are counted once and not split into words", () => {
  const k = extractKeywords("Machine learning and deep learning. Machine learning again.");
  assert.equal(k.get("machine learning"), 2);
  assert.equal(k.get("deep learning"), 1);
  assert.equal(k.get("learning"), undefined);
  assert.equal(k.get("machine"), undefined);
});

test("stopwords and numbers are ignored", () => {
  const k = extractKeywords("We are looking for 5+ years of experience with strong skills.");
  assert.equal(k.size, 0);
});

test("JD keywords rank repeated skills first", () => {
  const top = pickJdKeywords(JD).map((k) => k.term);
  assert.equal(top[0], "react");
  assert.equal(top[1], "typescript");
  assert.ok(top.includes("machine learning"));
  assert.ok(top.includes("ci/cd"));
  assert.ok(!top.includes("senior"), "one-off non-skill words are dropped");
});

test("resume match finds synonyms and reports what is missing", () => {
  const r = matchResumeToJd(RESUME, JD);
  const matched = r.matched.map((k) => k.term);
  const missing = r.missing.map((k) => k.term);
  for (const term of ["react", "typescript", "next.js", "node.js", "ci/cd", "unit testing"]) {
    assert.ok(matched.includes(term), `expected ${term} to match`);
  }
  for (const term of ["graphql", "aws", "docker", "machine learning", "figma"]) {
    assert.ok(missing.includes(term), `expected ${term} to be missing`);
  }
  assert.ok(r.score > 50 && r.score < 100, `score ${r.score}`);
  const weightSum = [...r.matched, ...r.missing].reduce((s, k) => s + k.weight, 0);
  assert.ok(Math.abs(weightSum - 1) < 1e-9);
});

test("identical text scores 100 and empty text scores 0", () => {
  assert.equal(matchResumeToJd(JD, JD).score, 100);
  assert.equal(matchResumeToJd("", JD).score, 0);
  assert.equal(matchResumeToJd(RESUME, "").score, 0);
});

test("score bands", () => {
  assert.equal(scoreBand(80).label, "Strong match");
  assert.equal(scoreBand(60).label, "Partial match");
  assert.equal(scoreBand(10).label, "Weak match");
});
