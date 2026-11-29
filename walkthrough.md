# Security Summary

## Overview & Key Boundaries
- **Server-Side AI Secret Isolation**: `GEMINI_API_KEY` is read strictly on the server inside `src/server/chatHandler.ts`, `server.ts`, and `api/health.ts`. No client variable exposes API keys to the browser, and `.env.example` contains only placeholder variable names.
- **Origin & Cross-Site Request Protection**: `src/server/security.ts` (`verifyApiOrigin`) inspects `Origin`, `Referer`, `Host` / `X-Forwarded-Host`, `Sec-Fetch-Site`, `APP_URL`, `VERCEL_URL`, and `ALLOWED_ORIGINS`, rejecting cross-origin mutations to `/api/chat` and `/api/submissions` (plus Express `/api/bookings`, `/api/quotes`, `/api/inquiries`, `/api/handoffs`) with HTTP `403 ORIGIN_FORBIDDEN`.
- **Prompt Injection & Tool Execution Boundaries**: `src/server/chatHandler.ts` instructs Gemini to treat visitor messages, custom city overrides, and custom brand overrides as untrusted input. `src/server/agentTools.ts` validates every tool argument (email, 7-15 digit phone, non-past ISO dates, category `allowedActions` permissions), rejects disallowed actions (such as booking on audit dashboards), and enforces an explicit user-confirmation gate (`confirmed !== true` returns a `pendingAction` review card rather than submitting).
- **API Input Validation, Payload Limits & Scoped Rate Limiting**: Express (`server.ts`, `32kb` JSON limit) and Vercel handlers (`api/chat.ts`, `api/submissions.ts`, `32KB` cap + `POST` method checks) enforce strict schemas and bounded string lengths. Sliding-window rate limiters (`checkRateLimit('chat')` and `checkRateLimit('submit')`) return HTTP `429` with `Retry-After` headers when exceeded.
- **SSRF-Safe Optional Persistence & Webhooks**: `src/server/store.ts` validates `SUPABASE_URL` and `LEAD_WEBHOOK_URL` via `isSafeWebhookUrl` to block non-HTTP(S) protocols, localhost, loopback, link-local metadata, and private RFC1918 ranges.
- **Honest Failure Handling & Safe Rendering**: Missing/placeholder `GEMINI_API_KEY` returns `503 AI_UNAVAILABLE`; upstream quota issues return `429 RATE_LIMITED`; unexpected errors log structured non-secret summaries and return clean JSON without stack traces. All UI messages, tool indicators, confirmation cards, quote/booking summaries, and agency inquiries render strictly as React text nodes with zero raw HTML injection.

---

## PoC Verification

### 1. Build, TypeScript, Automated Tests & Code Scan
- `npm run lint` (`tsc --noEmit`): passed with 0 errors across frontend, backend server modules, Vercel `api/*.ts`, and tests.
- `npm run build` (`vite build`): compiled cleanly (`dist/` bundle generated).
- `npm test` (`tsx tests/agentic-platform.test.ts`): all 10 automated test suites passed covering all 15 categories, synced `faqQuickAnswers.timing`, `CATEGORY_ALIASES`, all 12 tool declarations and executions, permission boundaries, confirmation gates, `verifyApiOrigin`, `checkRateLimit`, `handleSubmissionRequest`, and offline `503` fallback.
- Pattern scan (`grep -rnE "dangerouslySetInnerHTML|border-l-4|—" src api server.ts`): 0 matches.

### 2. Live Express Server & Real Gemini Function-Calling Verification (`http://127.0.0.1:3000`)
- `GET /api/health` returned HTTP `200` with `{"ok":true,"liveAiConfigured":true,"model":"gemini-4-hydrogen","toolsCount":12,"categoriesCount":15,"storageBackend":"local-file","webhookConfigured":false}`.
- All 15 category URL paths (`home-services`, `dental-clinic`, `real-estate-agency`, `big-retailer`, `restaurant-cafe`, `law-finance`, `specialty-shop`, `ecommerce-store`, `single-real-estate-agent`, `salon-spa`, `gym-fitness`, `car-auto`, `retail-audit-dashboard`, `saas-docs-audit`, `wholesaler-dashboard`) returned HTTP `200`.
- Cross-origin guard check (`POST /api/chat` with `Origin: https://evil.example`) returned HTTP `403 ORIGIN_FORBIDDEN`.
- `POST /api/submissions` booking and agency inquiry requests returned HTTP `201` with server-generated reference IDs (`BK-3DC96B` with status `requested`, and `INQ-495107` with status `received`).
- Live multi-turn Gemini verification (`gemini-4-hydrogen`, `POST /api/chat`):
  - **Emergency Home Services Inquiry**: Returned `200`, `mode: "live-ai"`, executed `Checked business hours`, `Updated session contact info`, and `Prepared human handoff draft`, prioritized water shutoff safety, remembered `Jordan Lee`, flagged `needsHumanHandoff: true`, and held submission behind `pendingAction` (`handoff`).
  - **Dental Quotation + Multi-Turn Memory**: Turn 1 returned `200` executing `Inspected service details`, `Updated session contact info`, and `Prepared quotation draft`, explaining cost factors without inventing prices and returning `pendingAction.kind: "quote"`. Turn 2 answered Saturday hours via `Checked business hours` while retaining `Alex Rivera` and the pending `Checkup & Cleaning` scope.
  - **SaaS QA Audit Dashboard**: Returned `200` executing `Listed audit checks`, prioritized `QA-201`, and did not expose or execute out-of-scope consumer booking actions.
