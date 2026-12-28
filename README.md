# Shriyash Sharma Engineering Platform

Engineering portfolio platform behind [shriyashsharma.com](https://shriyashsharma.com): a Next.js frontend, FastAPI backend and Postgres with pgvector, with a RAG assistant grounded in the site's own projects and articles, an AI Lab of browser tools for learning retrieval, and an authenticated dashboard CMS.

The repository is a monorepo with separate web and API applications. It covers public content delivery, editorial content management, dashboard authentication, media handling, typed backend boundaries, and a hand-written retrieval pipeline: content ingestion and chunking, embeddings, pgvector (HNSW) retrieval, and an assistant that answers from retrieved context with cited sources. The standalone search API is a defined boundary that is not implemented yet.

## Structure

```txt
apps/
  web/   Next.js App Router frontend
  api/   FastAPI backend foundation
packages/
  shared-types/
  config/
  utilities/
infrastructure/
  docker/
  scripts/
  deployment/
docs/
```

## Prerequisites

- Node.js 22+
- pnpm 9+
- Python 3.12+
- uv
- Docker, optional for local full-stack development

Install `uv`:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

## Local Development

Frontend:

```bash
cd apps/web
npm install
npm run dev
```

Backend:

```bash
cd apps/api
cp .env.example .env
uv sync
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Docker:

```bash
docker compose up --build
```

For architecture-oriented onboarding, start with:

- `docs/architecture/onboarding.md`
- `docs/architecture/request-lifecycle.md`
- `docs/architecture/auth-architecture.md`
- `docs/architecture/cms-architecture.md`
- `docs/architecture/adrs/`

## Quality Checks

Frontend:

```bash
cd apps/web
npm run lint
npm run typecheck
npm run build
```

Backend:

```bash
cd apps/api
uv run ruff check .
uv run ruff format --check .
uv run mypy app tests
uv run pytest
```

## Backend Boundaries

- `GET /health` — service health and environment metadata
- `GET /platform` — product/platform capability metadata
- `GET /content` — structured content collection registry
- `GET /content/{type}` — public published content list
- `GET /content/{type}/{slug}` — public published content detail
- `POST /admin/content/{type}` — dashboard-ready content create
- `PUT /admin/content/items/{id}` — dashboard-ready content update
- `DELETE /admin/content/items/{id}` — dashboard-ready content delete
- `POST /admin/content/index/reindex` — rebuild the retrieval index from published content
- `POST /assistant` — RAG assistant answer grounded in retrieved portfolio content, with cited sources
- `POST /assistant/stream` — the same answer over Server-Sent Events, sent as one event rather than token by token
- `POST /ai-lab/rag-explorer` — AI Lab tool that shows chunking, similarity scores and retrieval step by step over text the visitor supplies
- `POST /search` — standalone semantic search contract, not yet implemented

## Database Workflow

```bash
cd apps/api
uv run alembic upgrade head
uv run python scripts/seed_content.py
```

To add content and docs to the assistant's knowledge base:

```bash
uv run python scripts/ingest_knowledge.py
```

The run skips documents whose text and index settings have not changed.

To measure how well search finds the right sources (questions live in
`apps/api/evals/retrieval_questions.json`):

```bash
uv run python scripts/eval_retrieval.py
```

## Roadmap

Built:

- content ingestion and chunking
- pgvector semantic retrieval
- AI assistant over Server-Sent Events
- a retrieval evaluation set
- authenticated dashboard tooling

Next:

- standalone semantic search endpoint
- token-level assistant streaming
- reranking, and an evaluation set for answer quality
- Redis caching and shared rate limits
- background ingestion jobs
- retrieval and AI observability

See `docs/architecture/current-limitations.md`, `docs/backend-architecture.md`, `docs/local-development.md`, and
`docs/architecture/`.
