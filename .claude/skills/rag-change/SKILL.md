---
name: rag-change
description: Checklist for changing the portfolio assistant's prompt, chunking, embeddings or retrieval. Use for any change in apps/api/app/ai.
---

# Change the assistant or its search

1. Read `docs/architecture/ai-rag-architecture.md` and the files you will change.
2. Write down one or more real questions that go wrong today, and what a good answer looks like. Add them to `apps/api/evals/retrieval_questions.json` and record the baseline with `uv run python scripts/eval_retrieval.py` (the owner approves it; it reads the configured database).
3. Find the cause. If the right chunk was not retrieved, fix search. If it was retrieved but ignored, fix the prompt.
4. Make the smallest change that fixes it. Change one setting at a time.
5. Decide whether the index must be rebuilt:
   - Splitting code changed: bump `CHUNKER_VERSION` in `chunking.py`, then yes.
   - Chunk size, overlap or embedding model changed: yes.
   - Prompt, `rag_top_k` or `rag_min_similarity` changed: no.
6. Add or update a test in `apps/api/tests/`. From `apps/api/`, run `uv run ruff check .`, `uv run mypy app tests` and `uv run pytest`.
7. Update the docs if the behaviour changed.
8. Show the owner the questions, the evaluation summary and answers before and after, and any rebuild needed. Don't commit or push unless they ask.

Never run the ingestion script against the production database yourself. Ask the owner.
