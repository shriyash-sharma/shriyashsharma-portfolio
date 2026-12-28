---
name: release-check
description: Checks to run before committing and pushing to main, which deploys the site, the API and database migrations. Use when the owner asks to commit, push, release or deploy.
---

# Release check

A push to `main` goes live straight away. Only push when the owner asks.

1. Run `git status` and `git diff --stat`. Commit only the files that belong to this change; the owner often has other work in progress. Stage files by name, not with `git add -A`.
2. Run the checks for every app the change touches:
   - `apps/web/`: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
   - `apps/api/`: `uv run ruff check .`, `uv run ruff format --check .`, `uv run mypy app tests`, `uv run pytest`
3. If the change touches `apps/api/app/api/`, auth, the assistant or anything public, run the `security-reviewer` agent on the changed files.
4. Read the staged diff for secrets, private data and client or employer names. The repository is public.
5. If it includes a migration, say that it will run on production.
6. If it changes chunking or embeddings, say that the owner must run the ingestion script after the deploy.
7. Write a commit message in the repository's style (`feat(web): …`, `fix(api): …`), then commit and push.
8. After the push, check the live site or endpoint and the CI run (`gh run list --limit 3`).
