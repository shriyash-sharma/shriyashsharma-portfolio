---
name: add-api-route
description: Steps for adding or changing a FastAPI endpoint and the Next.js route that calls it. Use when adding an API endpoint, an admin action, or a new data read for the site.
---

# Add an API route

1. Decide if it is public or admin. Admin routes go in `apps/api/app/api/routes/admin/` and take `_: CurrentAdminUser`.
2. Add the request and response models in `apps/api/app/schemas/`. Cap string and list lengths on public input.
3. Put the query in a repository in `apps/api/app/db/repositories/`. If it spans repositories or calls an AI provider, add a function in `apps/api/app/services/`.
4. Write the route: take `DbSessionDep`, call the repository or service, return the schema. Public routes that call an AI provider also depend on `enforce_assistant_rate_limit`.
5. Register a new router in `apps/api/app/api/router.py`.
6. Add tests in `apps/api/tests/`: the response contract, and a 401 test for admin routes. Tests run without a database.
7. If the browser needs it, add a same-origin route in `apps/web/src/app/api/` and call that from the page. Server Components use the helpers in `apps/web/src/lib/api`.
8. Run the API checks from `apps/api/` and the web checks from `apps/web/` (see `CLAUDE.md`).
9. If the route changes the database schema, use the `add-migration` skill first.
