# Portfolio API

FastAPI, SQLAlchemy 2.0 async, PostgreSQL with pgvector, Alembic. Python 3.12. Run every command from `apps/api/`.

## Layout

- `app/api/routes/`: public routes. `app/api/routes/admin/`: dashboard routes. Register new routers in `app/api/router.py`.
- `app/api/dependencies/`: `DbSessionDep`, `CurrentAdminUser`, `SettingsDep` and the rate-limit dependencies.
- `app/db/repositories/`: every database query. `app/db/models/`: SQLAlchemy models.
- `app/schemas/`: Pydantic request and response models.
- `app/services/`: logic that spans repositories or calls the AI providers.
- `app/ai/`: the RAG pipeline (ingestion, embeddings, retrieval, prompts). Read `.claude/rules/rag.md` first.
- `app/core/config.py`: all settings, read from the environment.

## How code is written here

- Routes stay thin: take dependencies, call a repository or service, return a schema. No SQL in routes.
- Everything is async. Use `AsyncSession` and `await`; never a blocking client inside a request.
- Admin routes take `_: CurrentAdminUser`. Without it the route is public.
- Public routes that call an AI provider depend on `enforce_assistant_rate_limit` and limit input size in the schema.
- New settings go in `Settings` in `app/core/config.py` with a safe default, and in `.env.example` if they need a value.
- `mypy --strict` must pass. Type every function, including tests (`-> None`).

## Database changes

Use the `add-migration` skill. Migrations run against production on every push to `main` (`.github/workflows/api-migrate.yml`), so each one needs a working `downgrade()`.

## Tests

Tests use `fastapi.testclient.TestClient` and run without a database or API keys (`APP_ENV=test`). Keep it that way: test logic as pure functions, and test routes only for their contract (status code and response shape).

## Check before finishing

```
uv run ruff check . && uv run ruff format --check . && uv run mypy app tests && uv run pytest
```

## Never

- Run `scripts/ingest_knowledge.py`, `scripts/seed_content.py`, `alembic upgrade` or the backup scripts against a remote database. Ask the owner.
- Read or edit `.env`.
