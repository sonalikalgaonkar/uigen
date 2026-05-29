# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup        # First-time setup: install deps, generate Prisma client, run migrations
npm run dev          # Start dev server with Turbopack
npm run dev:daemon   # Start dev server in background (logs to logs.txt)
npm run build        # Production build
npm run lint         # Run ESLint
npm test             # Run all Vitest tests
npm run db:reset     # Force-reset the SQLite database
```

To run a single test file:
```bash
npx vitest run src/lib/__tests__/file-system.test.ts
```

## Coding Standards

- Use comments sparingly; only for non-obvious or complex logic.

## Architecture Overview

UIGen is a Next.js 15 App Router application that lets users describe React components in natural language and see a live preview. The core loop is: **user chat → Claude API with tools → virtual file system update → iframe preview**.

### Request Flow

1. User types in `ChatInterface` → `ChatContext` (wraps Vercel AI SDK's `useChat`) sends messages + serialized file system to `POST /api/chat`
2. `api/chat/route.ts` streams responses from Anthropic Claude with two tools: `str_replace_editor` (create/modify files) and `file_manager` (rename/delete)
3. Tool calls update the in-memory `VirtualFileSystem` via `FileSystemContext`
4. `PreviewFrame` watches the file system, transpiles JSX via Babel, and hot-reloads the sandboxed iframe
5. On completion, `onFinish` persists messages + file system JSON to Prisma (SQLite) if the user is authenticated

### Key Abstractions

**Virtual File System** (`src/lib/file-system.ts`): An in-memory tree of files/directories. Claude's tools operate on this; it serializes to JSON for database storage. No files are written to disk.

**Language Model Provider** (`src/lib/provider.ts`): Returns the Anthropic model or a `MockLanguageModel` when `ANTHROPIC_API_KEY` is absent. The mock is used in tests.

**JSX Transformer** (`src/lib/transform/jsx-transformer.ts`): Transpiles generated JSX/TSX to browser-executable JS using Babel standalone. The preview iframe uses import maps to resolve bare specifiers like `react`.

**Authentication** (`src/lib/auth.ts`, `src/middleware.ts`): JWT tokens in HTTP-only cookies, verified in Next.js middleware. Anonymous users can work locally; projects only persist to the database for signed-in users.

### Database

SQLite via Prisma. Two models: `User` (email/password) and `Project` (stores `messages` and `data` as JSON blobs). The file system state and full conversation history are stored in those JSON fields.

### Environment Variables

- `ANTHROPIC_API_KEY` — required for real component generation (falls back to mock if absent)
- `JWT_SECRET` — required for auth token signing
- `DATABASE_URL` — defaults to `file:./dev.db`
