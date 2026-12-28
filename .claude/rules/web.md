---
paths:
  - "apps/web/src/**"
---

# Web rules

- Use Server Components by default. Add `"use client"` only for state, effects or browser APIs.
- From the browser, call our own `/api/...` routes, never the backend's address. On the server, use the helpers in `src/lib/api`.
- Never expose a secret through a `NEXT_PUBLIC_` variable. Those values reach every visitor's browser.
- Reuse `src/components/ui` and `src/components/shared` before adding a component.
- Every public page needs a title, a description, one `h1`, and controls that work with the keyboard.
- Before you finish, run `npm run lint`, `npm run typecheck` and `npm test` from `apps/web/`.
