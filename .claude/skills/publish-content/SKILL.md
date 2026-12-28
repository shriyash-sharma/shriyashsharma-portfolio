---
name: publish-content
description: Checklist for writing or updating a portfolio project, case study, article or architecture note so it publishes cleanly and the assistant can answer from it. Use when drafting or editing portfolio content.
---

# Publish portfolio content

Content lives in the CMS (`content_items`), not in code. The owner publishes it from the dashboard; you help write it.

1. Check for confidential information. Don't name employers' clients or internal projects, or quote their metrics, unless the owner confirms they are public. Describe the pattern instead, as the existing case studies do.
2. Write in Markdown. Give it a clear title, a one-sentence description (used for SEO and cards), and headings that each answer one question. The assistant retrieves by heading section, so a section should make sense on its own.
3. Pick the type (`project`, `case-study`, `article`, `architecture-note`, `experiment`, `research-log`) and add related tags.
4. Leave `ai_indexable` on if the assistant should answer from it.
5. When the owner publishes or edits it in the dashboard, the API reindexes that item. A bulk import or a direct database change needs `scripts/ingest_knowledge.py`, which the owner runs.
6. Add one or two questions this content should answer to `apps/api/evals/retrieval_questions.json`, with the title as the expected source.
7. Files in `docs/architecture/` are also public and indexed. Use them for architecture notes, never for private notes.
