# AGENTS.md — AskHuber Frontend

## Purpose
The **AskHuber** frontend, built with Next.js (App Router + TypeScript) and deployed on **Vercel**.
It consumes a **FastAPI** REST API hosted on a VPS via the `NEXT_PUBLIC_API_URL` environment variable.

## Expected Structure
- `app/`: Routes, layouts, `page.tsx`, and loading/error states.
- `components/`: Reusable UI components and search/results views.
- `lib/api.ts`: A typed HTTP client for interacting with the FastAPI backend.
- `types/`: TypeScript contracts aligned with the FastAPI schemas.

## Rules for Agents
1. **Plan before editing:** Summarize the affected files and any assumptions before making major changes.
2. **Strict scope:** Do not modify the Python backend or any files outside the `frontend/` directory unless explicitly requested.
3. **Strict typing:** Avoid using `any`; define interfaces/types for all requests, responses, and errors.
4. **Environment variables:** Use `NEXT_PUBLIC_API_URL` for backend calls. Never hardcode VPS IP addresses/URLs, and do not include secrets in client-side code.
5. **Mandatory UX standards:** Every call to the FastAPI backend must account for `loading` states, `error` states (with human-readable messages), and `empty` states.
6. **Dependencies:** Do not install new packages without justifying why the existing dependencies are insufficient.
7. **Language:** All UI copy, metadata, and code comments are in English. The interface stays in English regardless of the language of the user's question or of the returned answer. Do not edit the backend unless explicitly requested.
8. **Motion:** Keep motion subtle and purposeful (short fades, small offsets), prefer CSS over animation libraries, and respect `prefers-reduced-motion: reduce` in every animation, transition, and scripted scroll.

## Verification Commands (run from the `frontend/` directory)
- Development: `npm run dev`
- Linting: `npm run lint`
- Type checking: `npx tsc --noEmit`
- Production build: `npm run build`

## Definition of Done
- No TypeScript or ESLint errors.
- `npm run build` passes locally.
- `git status` shows no temporary files or exposed secrets.

## Please note
Backend is not deployed in a VPS yet, still running in local

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
