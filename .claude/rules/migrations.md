---
paths:
  - "apps/api/app/db/migrations/**"
  - "apps/api/app/db/models/**"
  - "apps/api/alembic.ini"
---

# Migration rules

A push to `main` that touches these paths runs `alembic upgrade head` against production (`.github/workflows/api-migrate.yml`), while Render deploys the new code at the same time.

- Name files `NNNN_short_description.py` and set `revision` to the same name. `down_revision` is the previous file.
- Every migration has a `downgrade()` that undoes it.
- Old code must keep working on the new schema while the deploy finishes: add columns as nullable or with a server default, and drop or rename columns only in a later release.
- Never change a migration that has already been pushed. Add a new one.
- Changing the embedding vector size needs a migration and a full rebuild of the search index. Tell the owner.
- Don't run `alembic upgrade` against a remote database. Ask the owner.
