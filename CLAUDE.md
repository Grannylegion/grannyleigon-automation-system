# CLAUDE.md — AI Assistant Guide

## Project Overview

**grannyleigon-automation-system** is a Node.js automation system ("Granny and Buddy Product Automation System") built around the Anthropic Claude API, Express, scheduled cron jobs, and HTTP integrations.

- **Repository**: `github.com/Grannyleigon/grannyleigon-automation-system`
- **Runtime**: Node.js 18.x (see `.node-version`)
- **Status**: Early development — core application files are not yet implemented

---

## Repository Structure

```
grannyleigon-automation-system/
├── .node-version          # Pins Node.js to version 18
├── package.json           # Dependencies and npm scripts (entry: server.js)
├── index.js               # Currently contains stale package.json content (needs replacement)
├── nixpacks.toml          # Deployment build config (Nixpacks)
├── nixpacks.tmol          # Empty placeholder — safe to ignore
├── README.md              # Minimal project readme
├── granny and buddy automation  # Single-line file with repo URL
└── CLAUDE.md              # This file
```

> **Note**: `server.js` (the declared `main` in `package.json`) does not exist yet — it must be created before `npm start` will work.

---

## Stack & Dependencies

| Package | Version | Purpose |
|---|---|---|
| `@anthropic-ai/sdk` | ^0.27.0 | Anthropic Claude API client |
| `express` | ^4.18.2 | HTTP server / REST API |
| `axios` | ^1.6.0 | Outbound HTTP requests |
| `node-cron` | ^3.0.3 | Scheduled/recurring tasks |

---

## Known Issues (as of last analysis)

1. **`server.js` is missing** — `package.json` declares `"main": "server.js"` and `"start": "node server.js"`, but the file does not exist. Running `npm start` will fail.
2. **`index.js` has wrong content** — the file contains package.json-like JSON instead of JavaScript application code. It likely needs to be replaced or repurposed.
3. **No tests** — no test framework or test files are present.
4. **No environment config** — no `.env.example` or documented environment variables.
5. **`nixpacks.tmol`** — appears to be a typo of `nixpacks.toml`; the `.tmol` file is empty (1 byte) and can be deleted.

---

## Development Workflow

### Setup

```bash
# Ensure Node.js 18 is active (use nvm, volta, or asdf)
node --version   # should be 18.x

npm install
```

### Running

```bash
npm start        # runs: node server.js
```

### Building

```bash
npm run build    # currently a no-op: echoes "Build complete"
```

### Deployment

The project uses **Nixpacks** for deployment (e.g., Railway, Render):

```toml
# nixpacks.toml
[phases.setup]   → installs Node.js 18 + npm
[phases.install] → npm install
[phases.build]   → npm run build
[start]          → npm start
```

No Docker or docker-compose setup exists.

---

## Key Conventions

### Entry Point

The canonical entry point is **`server.js`**. When creating `server.js`:
- Initialize the Express app
- Register routes
- Start the cron scheduler
- Connect to the Anthropic SDK

### Claude API Usage

Use `@anthropic-ai/sdk` following current Anthropic SDK conventions. Prefer the latest Claude models. API keys should be provided via environment variables — never hardcoded:

```js
const Anthropic = require('@anthropic-ai/sdk');
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
```

### Scheduled Jobs

Use `node-cron` for recurring tasks:

```js
const cron = require('node-cron');
cron.schedule('*/5 * * * *', () => { /* task */ });
```

### HTTP Requests

Use `axios` for outbound calls (e.g., webhooks, external APIs).

### Environment Variables

All secrets and environment-specific values must come from `process.env`. Document every required variable in `.env.example` (which does not yet exist — create it when introducing new env vars).

---

## Git Branch Conventions

- **`main`** — stable, production-ready code
- Feature/task branches follow the pattern: `claude/<description>-<id>`

Current active feature branch: `claude/add-claude-documentation-dqq0A`

---

## What Needs to Be Built

Based on the declared dependencies and project name, the system likely needs:

1. `server.js` — Express HTTP server + route definitions
2. Claude API integration module — wrapping `@anthropic-ai/sdk`
3. Automation task modules — scheduled jobs via `node-cron`
4. External integration calls — via `axios`
5. `.env.example` — documenting required environment variables
6. Tests — no test framework is set up yet

---

## Notes for AI Assistants

- Always check whether `server.js` exists before referencing it — it is the declared entry point but currently absent.
- `index.js` contains incorrect content and should not be treated as the application entry point until it is corrected.
- When adding features, prefer editing `server.js` (once created) over creating additional top-level files unless separation of concerns clearly warrants it.
- Do not commit secrets or API keys. Always use `process.env` references.
- The `nixpacks.tmol` file (note the typo) is safe to remove; it is empty.
- No CI/CD pipeline exists yet — do not assume automated checks will run on push.
