# AI Agentic Web - App

Vite + React + TypeScript app with an Express server and server-side
Gemini function calling. One reusable platform that renders 15 sample
industry websites, each with its own AI assistant, booking and quote
flows, and human handoff rules.

## What this is

Small owner-run businesses get a website that does more than sit
there: it answers customer questions from the business's own services,
hours, and policies, collects booking and quotation requests, and
hands off to a human for emergencies or complex cases. This repo is
the working app behind that idea.

Each of the 15 sample demos is a fictional business, clearly labelled
as a sample. The assistant only answers from that business's approved
data. It never invents prices. A booking or quote request is only
recorded after the visitor confirms it.

Live sites (page text fetched and checked on 11 Dec 2026):

- https://ai-agentic-web-app.vercel.app/
- https://ai-agentic-web.vercel.app/

## Screenshots

The images below are the app's own hero artwork files in
`src/assets/images/`, not screenshots of the app running. Rendered
screenshots of the live site are in the next section.

![Dental demo hero artwork](src/assets/images/hero_dental_clinic_1795797274286.jpg)
*Hero artwork for the dental demo (1376x768).*

![Home services hero artwork](src/assets/images/hero_home_services_1795797273795.jpg)
*Hero artwork for the home services demo (1376x768).*

![Real estate hero artwork](src/assets/images/hero_real_estate_home_1795797274827.jpg)
*Hero artwork for the real estate demo (1376x768).*

![Restaurant hero artwork](src/assets/images/hero_restaurant_table_1795797274492.jpg)
*Hero artwork for the restaurant demo (1376x768).*

![Salon hero artwork](src/assets/images/hero_salon_studio_1795797275028.jpg)
*Hero artwork for the salon demo (1376x768).*

## Rendered screenshots

Real rendered screenshots of the live app, captured 11 Dec 2026
in headless Chromium from https://ai-agentic-web-app.vercel.app/:

![Live app homepage, desktop 1280px](screenshots/AI-agentic-Web/homepage-app-desktop-1280.png)
*Live app homepage at 1280px: hero, "From Static Brochure Pages to
Guided Customer Conversations", and the demo assistant bar.*

![Live app homepage, phone 390px](screenshots/AI-agentic-Web/homepage-app-mobile-390.png)
*Live app homepage at 390px phone width. Text and buttons stay
legible.*

![Live demo directory, desktop 1280px](screenshots/AI-agentic-Web/demo-dental-app-desktop-1280.png)
*The 15-demo directory on the live app homepage, scrolled to the
Aura Dental and Wellness demo card, at 1280px. The `?cat=` address
loads the homepage, not the demo itself, so the demo is reached
from this directory.*

![Live demo directory, phone 390px](screenshots/AI-agentic-Web/demo-dental-app-mobile-390.png)
*The same demo directory at 390px phone width, showing the Aura
Dental and Wellness card.*

The older deployment at https://ai-agentic-web.vercel.app/ serves a
different landing page, a product studio page, not the app homepage:

![Older deployment homepage, desktop 1280px](screenshots/AI-agentic-Web/homepage-old-desktop-1280.png)
*Older deployment homepage at 1280px: "Custom Websites, AI Agents
and Business Automation", with an "Explore 15 Interactive Demos"
button.*

## What is real, and what is not

Real: the code is a real Vite + React 19 app with an Express server
(`server.ts`, 153 lines). The server exposes real API routes (listed
below). The assistant has 12 real tool declarations in
`src/server/agentTools.ts`, counted in the file: business information,
business hours, services, service details, demo availability, booking
request, quotation request, customer information, FAQ search, human
handoff, contact information, and conversation context. The Gemini
key is read server-side only; the code returns `AI_UNAVAILABLE` when
no key is configured (checked in `src/server/chatHandler.ts`). The
15 sample categories are real entries in `src/data/samples.ts`.
Rate limits and a 32KB JSON body limit are set in the code. The live
site serves the real homepage text with all 15 demos listed.

Not real: the 15 businesses are fictional samples, and their names,
hours, prices, and conversations are made-up demo data. The audit
dashboard numbers are labelled simulated. The repo's own
`walkthrough.md` describes past verification runs (lint, build,
tests, and a live Gemini session), but those runs were not repeated
on this machine, so they are the repo's claims, not fresh proof.
Chat needs a Gemini API key to answer live; without one it answers
from the offline fallback, not from a real model.

## The 15 sample demos

Names below are from the live site's own demo list, fetched
11 Dec 2026. All are labelled sample demos on the site.

| Demo | Sample business |
|---|---|
| Home Services | Apex Climate, Plumbing and Electrical |
| Dental / Medical Clinic | Aura Dental and Wellness |
| Real Estate Agency | Vanguard Architectural Estates |
| Big Retailer | Northstar Home and Living |
| Restaurant / Cafe | Nocturne Bistro and Roastery |
| Law / Finance | Alder and Vance Advisory |
| Specialty Shop | Kurogane Horology and Objects |
| E-Commerce / Shopify Store | Vespera Minimal Tech Gear |
| Single Real Estate Agent | Elena Rostova, Private Property Advisor |
| Retail Audit Dashboard | Meridian Retail Telemetry |
| Salon / Spa | Sora Botanical Spa and Hair Atelier |
| SaaS QA / Documentation Audit | Veritas Spec and QA Intelligence |
| Gym / Fitness | Kinetic House Strength and Conditioning |
| Car Dealership / Auto Service | Obsidian Atelier Motors |
| Wholesaler / Distributor | Titan Supply and Wholesale Portal |

## API routes

All routes live in `server.ts`. Mutations pass an origin check and
rate limits before they run.

| Route | What it does |
|---|---|
| `GET /api/health` | Health check: AI configured or not, tool count, category count |
| `POST /api/chat` | Chat with the assistant for one sample business |
| `POST /api/submissions` | Generic submission (booking, quote, enquiry, handoff) |
| `POST /api/bookings` | Booking request |
| `POST /api/quotes` | Quotation request |
| `POST /api/inquiries` | Agency enquiry |
| `POST /api/handoffs` | Human handoff request |

Limits, read from the code and `.env.example`: JSON body max 32KB,
chat max 20 requests per minute, submissions max 12 per minute.
Cross-origin mutation requests are rejected with `403
ORIGIN_FORBIDDEN`. A booking or quote is held as a pending action
until the visitor confirms it; unconfirmed requests are not
submitted.

## How it works

The frontend is React 19 with Tailwind CSS 4 (`vite.config.ts`
uses `@tailwindcss/vite` and `@vitejs/plugin-react`). `src/App.tsx`
(286 lines) picks a sample from the URL and renders that business's
pages: header, hero, services, sample studio, audit dashboard, and
the AI agent widget.

The backend is Express, started by `tsx server.ts` on port 3000 by
default. In development it also serves Vite with hot reload. Chat
requests go to `src/server/chatHandler.ts`, which calls Gemini with
the 12 tool declarations and the current sample's data. Tool calls
run through `executeAgentTool` in `src/server/agentTools.ts`, which
validates every argument (email format, 7 to 15 digit phone,
non-past dates) and checks the category's allowed actions, so an
audit dashboard sample cannot take bookings.

Storage is local files by default (`src/server/store.ts`). Supabase
is optional: `supabase/schema.sql` exists, and `SUPABASE_URL` plus
`SUPABASE_SERVICE_ROLE_KEY` turn it on. A lead webhook URL is also
optional. Nothing is persisted to a real database unless those
values are set.

Vercel serves the same code through `api/chat.ts`,
`api/health.ts`, and `api/submissions.ts`, with rewrites in
`vercel.json` sending all other paths to the app.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start the Express + Vite dev server (`tsx server.ts`) |
| `npm run build` | Production build (`vite build`, output in `dist/`) |
| `npm run preview` | Serve the production build locally (`vite preview`) |
| `npm run lint` | Type check (`tsc --noEmit`) |
| `npm test` | Run the test file (`tsx tests/agentic-platform.test.ts`) |
| `npm start` | Start the server (`tsx server.ts`) |

## Run it

These commands are read from `package.json`. `npm install` was
tried on this machine on 11 Dec 2026 and failed (see Verification
status), so the local dev server is still unproven here.

    npm install
    npm run dev

Then open `http://localhost:3000/`. The app serves the homepage and
all 15 demo paths in local development, for example `/dental-clinic`
and `/home-services`. On the live app deployment the deep paths do
not work: a direct load of `/dental-clinic` or `/industries` returns
a Vercel 404 page (checked 11 Dec 2026). The demos are reached from
the homepage directory instead, and `/?cat=dental-clinic` loads the
homepage, not the dental demo itself.

To run with live AI, set `GEMINI_API_KEY` in a `.env` file (see
`.env.example` for the full list of variables). Without a key, chat
answers from the offline fallback and the health endpoint reports
AI as unconfigured. Never put a real key in a file that gets
committed.

## Requirements

- Node.js and npm.
- A modern browser.
- A Gemini API key, only if you want live AI answers. Everything
  else runs without one.
- Optional: Supabase project and keys, only if you want database
  persistence instead of local files.

## Verification status (11 Dec 2026, plain words)

Verified by reading the files on this machine: the 15 sample
categories in `src/data/samples.ts`; the 12 tool declarations by
name in `src/server/agentTools.ts`; the API routes in `server.ts`;
the `AI_UNAVAILABLE` fallback in `src/server/chatHandler.ts`; the
rate limits and 32KB body limit; the 6 hero images in
`src/assets/images/` (dimensions checked); the live site at
https://ai-agentic-web-app.vercel.app/ returns the real homepage
text with all 15 demos listed (fetched 11 Dec 2026, 13:49 UTC).

Verified by rendering in a browser on 11 Dec 2026: the live app
site was opened in headless Chromium and the homepage (1280px and
390px) and the 15-demo directory (1280px and 390px, scrolled to
the Aura Dental and Wellness card) were captured as real
screenshots (see Rendered screenshots above). The older deployment
at https://ai-agentic-web.vercel.app/ was also opened and captured:
it serves a different product studio landing page, not the app
homepage. Direct loads of `/dental-clinic` and `/industries` on
the live app site return a Vercel 404 page, and `/?cat=dental-clinic`
loads the homepage, so the demos are reached from the homepage
directory, not by deep link.

Not verified: `npm install` was tried on this machine on 11 Dec
2026 and failed with an ERESOLVE peer dependency conflict in the
root project (`@vitejs/plugin-react` ^6.1.1), so `npm run build`,
`npm run lint`, `npm test`, and `npm run dev` could not run and are
all unproven on this machine. The `walkthrough.md` claims about
past passing builds, tests, and a live Gemini session are the
repo's own notes and were not re-checked. The live `/api/health`
endpoint returns a Vercel 404 (checked 11 Dec 2026), so live chat
does not serve from the app deployment. The chat playground was not
opened and exercised in the browser. The next step is to fix the
dependency conflict, then run the build, lint, and tests.
