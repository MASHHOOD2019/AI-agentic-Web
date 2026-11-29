# Security Summary

## Overview & Key Boundaries
- **Server-Side AI Secret Isolation**: `GEMINI_API_KEY` is read strictly on the server inside `src/server/chatHandler.ts`, `server.ts`, and `api/health.ts`. No `VITE_` client environment variable exposes API keys to the browser, and `.env.example` contains only placeholder names.
- **API Input Validation & Payload Limits**: Both the Express server (`server.ts`, `16kb` JSON limit plus JSON parse/payload error middleware) and the Vercel serverless handler (`api/chat.ts`, `16KB` stream cap + HTTP `POST` enforcement) validate payloads before invoking `handleChatRequest`. Inside `src/server/chatHandler.ts`, `message` is stripped of control characters and bounded to 600 characters, `sampleId` is strictly allowlisted against `SAMPLES`, `city` and `brandName` are length-bounded, and conversation `history` is capped to the last 10 valid turns.
- **Per-IP Rate Limiting**: `src/server/chatHandler.ts` enforces a configurable sliding-window per-IP rate limiter (`CHAT_RATE_LIMIT_MAX`, `CHAT_RATE_LIMIT_WINDOW_MS`) returning HTTP `429` with `Retry-After` headers when exceeded.
- **Honest Failure Handling**: Missing or placeholder `GEMINI_API_KEY` returns `503 AI_UNAVAILABLE`; upstream quota issues return `429 RATE_LIMITED`; upstream provider failures return `502 AI_UPSTREAM_ERROR`. Errors never leak stack traces or environment details.
- **HTTP Security Headers**: Both `vercel.json` and `server.ts` attach `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Safe Rendering & Client Validation**: All user-entered chat messages, booking fields, quotation fields, and agency inquiry briefs render strictly as React text nodes with zero raw HTML injection. Booking, quotation, chat contact, and agency inquiry forms enforce client-side format and boundary checks (such as valid email format, 7+ digit phone validation, non-past booking dates, and minimum descriptive lengths).

---

## PoC Verification

### 1. Build, TypeScript, and Copy Checks
- `npm run lint` (`tsc --noEmit`): passed with 0 errors across frontend, Vercel `api/*.ts`, and `server.ts`.
- `npm run build` (`vite build`): passed, generating `dist/index.html`, bundled CSS/JS, and `dist/src/assets/images/` static hero/workflow assets.
- `grep -rnE "—|lorem|ipsum|Licensed|Verified customer|Verified feedback|4\.9|1,500" src/ index.html`: 0 matches.
- `bun audit`: 0 vulnerabilities reported across 263 packages.

### 2. Live Express Server & Endpoint Verification (`server.ts`, `PORT=3199`, `NODE_ENV=production`)
- `GET /api/health` returned HTTP `200` with `{"ok":true,"liveAiConfigured":false}` and headers `x-content-type-options: nosniff`, `referrer-policy: strict-origin-when-cross-origin`, `permissions-policy: camera=(), microphone=(), geolocation=()`.
- `POST /api/chat` with malformed JSON `{bad` returned HTTP `400` (`{"ok":false,"code":"INVALID_INPUT","message":"Invalid JSON request body."}`).
- `POST /api/chat` with whitespace-only `message` returned HTTP `400` (`{"ok":false,"code":"INVALID_INPUT","message":"Please enter a non-empty message up to 600 characters."}`).
- `POST /api/chat` with unknown `sampleId: "non-existent"` returned HTTP `400` (`{"ok":false,"code":"INVALID_INPUT","message":"Invalid or unknown business category selected."}`).
- `POST /api/chat` with valid payload (`sampleId: "home-services"`, `GEMINI_API_KEY` unset) returned HTTP `503` (`{"ok":false,"code":"AI_UNAVAILABLE","message":"Live Gemini AI is not configured on this server. Running in Demo Scripted Mode."}`).
- `POST /api/chat` rate-limit sequence with `CHAT_RATE_LIMIT_MAX=4` returned `503,503,503,503,429`.
- `GET /api/does-not-exist` returned HTTP `404` (`{"ok":false,"message":"API route not found."}`).
- All 15 category routes (`/home-services` through `/wholesaler-dashboard`) returned HTTP `200` serving the SPA shell (`<div id="root">`).

### 3. Direct Vercel Handler & Category Profile Verification (`tsx`)
- Direct invocation of `api/health.ts` returned `200 {"ok":true,"liveAiConfigured":false}`.
- Direct invocation of `api/chat.ts` with `GET` returned `405 {"ok":false,"code":"INVALID_INPUT","message":"Method not allowed. Use POST."}`.
- Direct invocation of `api/chat.ts` with valid `POST` body (`dental-clinic`, no API key) returned `503 AI_UNAVAILABLE`.
- Verified `SAMPLES` contains 15 categories with 15 distinct `hours` configurations and 15 distinct `contactConfig.demoEmail` values.
