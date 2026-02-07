# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NestJS backend for a personal accounting application with an LLM-powered chat interface. Users interact with their finances through natural language via an Ollama-backed chatbot that can create accounts, record transactions, run analytics, and manage recurring templates.

## Commands

```bash
npm run build            # Compile TypeScript (output: dist/)
npm run start:dev        # Dev server with auto-reload (port 3000)
npm run start:debug      # Dev server with debugger attached
npm run start:prod       # Production (run build first)
npm run lint             # ESLint with auto-fix
npm run format           # Prettier formatting
```

No test framework is configured.

## Architecture

**Stack:** NestJS + TypeORM + SQLite + Ollama (LLM)

### Module Structure

All feature modules follow the pattern: `Module → Service → Entity`. Only the `auth` and `chat` modules have controllers — all other modules expose services consumed by the chat tool system.

- **auth** — JWT-based authentication (signup/login). `JwtAuthGuard` protects routes; `@CurrentUser()` decorator extracts user from request.
- **users** — User entity and CRUD service. Imported by auth module.
- **accounts** — Bank/wallet accounts per user.
- **transactions** — Financial transactions. A transaction's type is implicit: expense (only `fromAccountId`), income (only `toAccountId`), transfer (both).
- **categories** — User-defined transaction categories.
- **recurring** — Templates for recurring transactions (name acts as trigger phrase).
- **chat** — The main user-facing module. Single endpoint: `POST /api`.

### Chat / LLM Tool System

The chat module is the core interaction layer. The flow:

1. `ChatController` receives a message, passes it to `ChatService`
2. `ChatService` sends the message + system prompt + 19 tool definitions to `OllamaService`
3. `OllamaService.chatWithToolLoop()` implements an agentic loop (max 10 iterations):
   - Sends conversation to Ollama API
   - If LLM returns tool calls → `ChatService.executeTool()` dispatches to the appropriate tool class
   - Tool results are appended to conversation history and the loop continues
   - Loop ends when LLM returns a text response (no tool calls)

Tool classes live in `src/chat/tools/` and are registered in `tool-registry.ts`:
- `AccountTools`, `TransactionTools`, `AnalyticsTools`, `RecurringTools`, `CategoryTools`

Each tool class receives service instances via constructor and implements methods that return JSON-stringified results.

### Database

SQLite with TypeORM. `synchronize: true` — schema auto-updates from entities (no migrations). Database file path configured via `DATABASE_PATH` env var (default: `./data/accountant.sqlite`). The `data/` directory is created at startup in `main.ts`.

### Global Setup (main.ts)

- CORS enabled
- `ValidationPipe` with `whitelist` and `transform`
- `HttpExceptionFilter` for consistent error responses

## Environment Variables

Defined in `.env` (see `.env.example`):

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_PATH` | SQLite file location | `./data/accountant.sqlite` |
| `JWT_SECRET` | JWT signing key | (must change for production) |
| `JWT_EXPIRATION` | Token lifetime | `7d` |
| `OLLAMA_BASE_URL` | Ollama API URL | `http://localhost:11434` |
| `OLLAMA_MODEL` | LLM model name | `qwen3:8b` |

## API Endpoints

- `POST /auth/signup` — Register (body: `{ username, password, defaultCurrency? }`)
- `POST /auth/login` — Login, returns JWT (body: `{ username, password }`)
- `POST /api` — Chat with LLM (body: `{ message }`, requires Bearer token)
