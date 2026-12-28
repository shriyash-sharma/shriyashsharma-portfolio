# Shriyash Sharma portfolio platform

Source code of shriyashsharma.com. **This repository is public**, so never commit secrets, private data or customer details.

## Structure

- `apps/web/`: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4. Read `apps/web/AGENTS.md` before writing Next.js code.
- `apps/api/`: FastAPI, SQLAlchemy 2.0 async, PostgreSQL with pgvector, Alembic. Python 3.12+.
- `docs/architecture/`: design notes and decision records (`adrs/`). `onboarding.md` says where to start for each kind of change.
- `legacy/`: the old Vite site. Don't change it.

## Commands

Run from `apps/web/`:

- Start: `npm run dev`
- Check: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`

Run from `apps/api/`:

- Install: `uv sync`
- Start: `uv run uvicorn app.main:app --reload --port 8000`
- Check: `uv run ruff check .`, `uv run ruff format --check .`, `uv run mypy app tests`, `uv run pytest`

## Conventions

- The browser calls the API through same-origin routes in `apps/web/src/app/api`, not directly. This keeps the session cookie on our own domain.
- Database queries live in `apps/api/app/db/repositories`. Routes stay thin.
- Public content reads and admin changes are separate routes. Every admin route takes `CurrentAdminUser`, which checks the login.
- Keep type checks strict on both sides. Don't add `any` or `# type: ignore` to hide an error.
- The assistant is a hand-written RAG pipeline on purpose (ADR 0010). Don't add an orchestration framework without asking.

## Agent setup

- `.claude/settings.json`: permissions and hooks. `guard.py` blocks secrets and secret files, `format_file.py` formats edited files, `rag_reminder.py` flags search-index rebuilds.
- `.claude/rules/`: path-scoped rules for the web app, the API, migrations and RAG.
- `.claude/skills/`: `add-api-route`, `add-migration`, `rag-change`, `publish-content`, `release-check`.
- `.claude/agents/`: `code-reviewer`, `security-reviewer`, `test-writer`.
- `apps/api/evals/` with `scripts/eval_retrieval.py`: the retrieval evaluation set for the assistant.
- `.github/workflows/ci.yml` runs the checks above on every push to `main`.

## Releases

- Work on `main`. Don't create branches or pull requests unless the owner asks.
- A push to `main` goes live: Vercel deploys the site, Render deploys the API, and database migrations run. Commit and push only when the owner asks.
