---
paths:
  - "apps/api/app/api/**"
  - "apps/api/app/db/repositories/**"
  - "apps/api/app/schemas/**"
  - "apps/api/app/services/**"
---

# API rules

- Routes stay thin. Queries go in `app/db/repositories`, cross-cutting logic in `app/services`.
- Every route under `app/api/routes/admin/` takes `_: CurrentAdminUser`. Add a test that the route returns 401 without a login.
- Public routes that cost money (AI calls, embeddings) depend on `enforce_assistant_rate_limit` and cap input length in the request schema.
- Return Pydantic schemas from `app/schemas`, never ORM objects.
- Error responses use `HTTPException` with a short `detail` that does not leak internals or stack traces.
- The browser reaches the API only through `apps/web/src/app/api`. A new public endpoint usually needs a matching Next.js route there.
- Before you finish, run `uv run ruff check .`, `uv run mypy app tests` and `uv run pytest` from `apps/api/`.
