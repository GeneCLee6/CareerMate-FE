# CareerMate AI — Frontend

**The React front end of an AI careers assistant: users upload their resume
and chat with Claude, with replies streamed in word by word over server-sent
events.**

React 19 · TypeScript (strict) · styled-components · react-router 7 · Jest +
Testing Library

**Live:** [careermate.pages.dev](https://careermate.pages.dev), on Cloudflare
Pages. It talks to the backend on Render's free tier, which sleeps when idle,
so the first request after a quiet spell can take around 50 seconds. Opening
any page starts it, and requests are held behind a "starting up" notice until
it answers, then sent once (`src/api/wake.ts`).
Signing up needs an emailed verification code.

Backend repository, including the Claude integration and the eval harness:
[CareerMate-BE](https://github.com/GeneCLee6/CareerMate-BE).

## What it does

- **AI assistant screen.** Chat with Claude about resumes, interviews and
  career planning. Replies stream in as they are written, with a summary of
  the model's thinking shown until the answer starts. Images and PDFs can be
  attached, and messages can be dictated through the browser's speech
  recognition in the user's chosen language.
- **Resumes.** Upload a PDF with real progress, then download or delete it
  from the sidebar; the assistant reads its text on the server.
- **Accounts.** Register, verify by emailed code, sign in, recover a password,
  first-run onboarding, settings, and deleting chat history.
- **Marketing site.** A landing page, plus Terms and Privacy pages.

## Architecture

```mermaid
flowchart LR
    Pages["pages/*<br/>(no fetch in components)"] --> API["api/*.ts<br/>typed client"]
    API -- "REST, Bearer token" --> BE["CareerMate-BE /v1"]
    API -- "POST + ReadableStream<br/>(SSE parsed by hand)" --> BE
    Pages -- "XHR PUT with progress" --> S3[("S3 presigned URL")]
    Ctx["AuthContext<br/>session + token"] --> Pages
```

Every request goes through the typed client in `src/api/` — components never
call `fetch` themselves, the one exception being the direct upload to S3. See
[`ARCHITECTURE.md`](./ARCHITECTURE.md) for the data flow and session design.

## Engineering highlights

1. **Streaming without `EventSource`.** `EventSource` can only make GET
   requests and cannot send an `Authorization` header, so the chat posts with
   `fetch` and reads `response.body` as a stream. `src/api/sse.ts` parses
   server-sent events by hand from chunks that can end mid-line or
   mid-character, skips the server's keep-alive comments, and ignores unknown
   event types so the server can add new ones.
2. **Failure and cancellation are designed in.** The user's turn appears
   immediately and is reconciled with the server's copy when the reply
   finishes. If the stream fails, the unanswered turn is removed and the draft
   and attachments are put back, so a retry is one click. Leaving the page or
   starting a new chat aborts the request, which also cancels the model call
   upstream.
3. **Uploads with real progress.** Files go straight from the browser to S3
   through a presigned URL, using `XMLHttpRequest` because `fetch` cannot
   report upload progress reliably.
4. **Not every 401 is an expired session.** A wrong password or code also
   returns 401, so those calls opt out of the automatic sign-out; only a
   rejected token ends the session.
5. **Strict types and a gated build.** TypeScript runs in strict mode, and CI
   treats build warnings as failures.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React 19 on Create React App |
| Language | TypeScript, strict mode |
| Styling | styled-components 6, design tokens in `src/styles/tokens.ts` |
| Routing | react-router-dom 7 |
| Icons | lucide-react |
| Contact form | EmailJS |
| Tests | Jest, React Testing Library, user-event |
| Hosting | Cloudflare Pages |

## Getting started

```bash
npm install --legacy-peer-deps   # react-scripts 5 with React 19 needs the flag
cp .env.example .env.local       # then fill in your own values
npm start                        # http://localhost:3000
```

Environment variables (`REACT_APP_*` values are bundled into the client, so
none of them may be a secret):

| Variable | Purpose |
| --- | --- |
| `REACT_APP_API_BASE_URL` | The CareerMate-BE API, including the `/v1` prefix |
| `REACT_APP_EMAILJS_PUBLIC_KEY`, `REACT_APP_EMAILJS_SERVICE_ID`, `REACT_APP_EMAILJS_TEMPLATE_ID` | The landing page's contact form. Until they are set, submitting the form logs the payload to the console instead of sending |

CRA reads environment variables only at start-up, so restart after editing
`.env.local`. To run against a local backend, start
[CareerMate-BE](https://github.com/GeneCLee6/CareerMate-BE) and point
`REACT_APP_API_BASE_URL` at `http://localhost:3000/v1` (start one of them on
another port).

### Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Dev server with hot reload |
| `npm run build` | Production bundle in `build/` |
| `npm test` | Test runner in watch mode |
| `CI=true npm test` | Run the suite once, as CI does |
| `npx tsc --noEmit` | Type-check without emitting output |

## Routes

| Path | Page | Auth |
| --- | --- | --- |
| `/` | Landing page | public |
| `/terms`, `/privacy` | Terms and Privacy | public |
| `/login` | Sign in | guests |
| `/register` | Register | guests |
| `/verify-email` | Email verification code | public |
| `/forgot-password` | Reset password (3 steps) | guests |
| `/onboarding` | First-run setup | required |
| `/app` | Assistant (resumes + chat) | required |
| `/settings` | Personal settings | required |
| anything else | Redirects to `/` | — |

Protected routes redirect to `/login` and send the user back afterwards.
`/verify-email` needs an address in the router state, so it is only reachable
from `/register` or from a sign-in the backend refused as unverified.

## Project structure

```
src/
├── api/          Typed API client: auth, users, resumes, uploads, chat, SSE parser
├── components/   Shared components: form fields, modal, toast, route guards, header
├── context/      AuthContext (session + token)
├── hooks/        Speech recognition and dictation languages
├── pages/        Home (landing, one folder per section), Login, Register,
│                 VerifyEmail, ForgotPassword, Onboarding, Chat, Settings, Legal
├── styles/       Design tokens
└── utils/        Validators, file and attachment checks, shared limits
```

## Testing and CI

```bash
CI=true npm test
```

Tests cover the API client (including the SSE parser and the streaming call),
the auth context, hooks, validators and the chat sidebar, waiting indicator
and streaming reply. GitHub Actions ([`ci.yml`](./.github/workflows/ci.yml))
runs on every pull request and every push to `main`: install, `tsc --noEmit`,
the test suite, and a production build with warnings treated as errors.

## Status

The product's first version is live: accounts, resumes and the streaming AI
assistant all work end to end. Next on the roadmap, tracked in the backend's
[`docs/PRD/`](https://github.com/GeneCLee6/CareerMate-BE/tree/main/docs/PRD),
are saved job ads and retrieval-augmented answers over them. A known gap:
assistant replies are shown as plain text, not rendered as Markdown.

## Documentation

| Document | Contents |
| --- | --- |
| [`PRD.md`](./PRD.md) | Product requirements, user stories, acceptance criteria |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Directory structure, data flow, session design |
| [`DESIGN.md`](./DESIGN.md) | Design system: type, colour, sizing, states |
| [`RULES.md`](./RULES.md) | Engineering conventions, testing, branch/PR/CI rules |
| [`DEPLOY.md`](./DEPLOY.md) | Hosting comparison and configuration |

---

Built spec-first with AI coding agents (Claude Code); every change goes
through review, tests and CI.
