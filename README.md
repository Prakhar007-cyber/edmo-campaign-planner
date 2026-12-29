# Campaign Planner

A marketing user at the fictional Connected University turns an event brief into approved campaigns:
**Brief → Plan → Drafts → Launch**. People approve every step, and the server enforces every rule.

**Live link:** https://edmo-campaign-planner-inky.vercel.app

## Demo logins

| Role | Email | Password | Access |
|---|---|---|---|
| Marketing | marketing@example.edu | marketing-demo | Everything |
| Admissions advisor | advisor@example.edu | advisor-demo | No access (403 from the API) |

## Setup

You need Node 24 and a Postgres database (a free [Neon](https://neon.tech) project works).

```bash
git clone https://github.com/Prakhar007-cyber/edmo-campaign-planner.git
cd edmo-campaign-planner
npm install
npm run db:setup
npm run dev
```

Before `npm run db:setup`, copy `.env.example` to `.env` and fill in `DATABASE_URL`,
`DATABASE_URL_UNPOOLED` and `SESSION_SECRET`. With access to the linked Neon project, `neon env pull` fills in the
database values.
`GEMINI_API_KEY` is optional. Without it, the offline template generator writes all text.

| Command | What it does |
|---|---|
| `npm test` | Runs all tests on an in-memory Postgres. No database or `.env` needed. |
| `npm run lint` / `npm run typecheck` | Checks code style and types |
| `npm run db:generate` | Creates a migration after a schema change |

### Deploy to Vercel

1. Run `npm run db:setup` once with the Neon connection strings in `.env`.
2. Import the repository on Vercel.
3. Add `DATABASE_URL` (Neon's pooled string) and `SESSION_SECRET` as environment variables.
4. Set the function region to the same region as the database, then deploy.

## Architecture

```
Browser
  │  pages read data                 buttons send JSON
  ▼                                  ▼
app/(planner)/ pages             app/api/ routes
  │  requireMarketingPage            │  plannerRoute: login (401), role (403), Zod (400)
  ▼                                  ▼
lib/services/   brief, plan, assets, launch, audit
  │                    │                       │
  ▼                    ▼                       ▼
lib/checks.ts     lib/generator/          db/ (Drizzle)
pure functions    template or Gemini      Postgres
```

- `lib/services/` holds the business rules. Pages and routes only call it.
- `lib/checks.ts` and `lib/plan.ts` are pure functions. The UI uses `lib/plan.ts` for live totals, and
  the server uses the same code to block approval.
- `lib/generator/` has one `TextGenerator` interface with two implementations.

## Data model

| Table | Holds | Notes |
|---|---|---|
| `users` | name, email, password hash, role | Role is `marketing` or `advisor` |
| `campaigns` | the brief, status, launch time | Status goes `planning` → `drafting` → `launched` |
| `plan_options` | channel, audience, reason, budget, selected | 4 to 6 per campaign |
| `assets` | content (JSON), status, variant | One per selected channel, plus a landing page and a form |
| `audit_logs` | user, campaign, action, details, time | Saved in the same transaction as the change |

Estimated registrations are calculated from the budget and never stored, so they cannot be out of date.

## Key decisions

- **One status controls every gate.** The plan can change only in `planning`, and assets only in `drafting`.
- **Row lock on each change.** Every change locks its campaign row first, so a second launch waits, sees
  `launched` and gets a 409.
- **Audit in the same transaction.** `writeAudit` needs a transaction, so a change cannot be saved without its log entry.
- **Checks run twice.** They run when an asset is approved and again at launch.
- **Drafts can break the rules, approvals cannot.** A user can save unfinished text. Approval returns one message per problem.
- **Gemini can fail safely.** Errors, timeouts, invalid output, repeated text and text that fails the checks all fall back to the template.
- **`pg` instead of Neon's HTTP driver.** The HTTP driver does not support interactive transactions. The app uses
  Neon's pooled connection, and migrations use the direct one.
- **No auth library.** Passwords use scrypt and the cookie is signed with HMAC, both from Node's `crypto`.

## Assumptions and limits

- Only Google's limits (30 and 90) come from the assignment. Other channel limits and all costs per
  registration are demo values in `lib/channels.ts`.
- Email and organic get a small budget for content and tools.
- Missing the registration goal shows a warning but does not block approval.
- A brief cannot be edited after it is submitted, because the plan is built from it.
- The promise check matches patterns. It can miss unusual wording, and it also blocks harmless text such
  as "admission is not guaranteed". Human approval is still the main safeguard.
- Event times are shown as Eastern Time. Audit times are in UTC.
- The launch is simulated. No ads are bought and no emails are sent.

## Tests

The tests cover the content checks (including the exact 30 and 90 limits), approval gates, approval
resets, launch rules, role access on every planner route, audit entries, both generators and login.

## What I would build next

- A chat panel that runs the same flow, with a confirm button before each approval or launch
- Login rate limiting
- A warning when two people edit the same asset
- Version history for each asset, so an older draft can be restored
- Results after launch, compared with the estimates

## How I used AI tools

I used AI tools to understand the architecture, choose the right stack, and help write the code. I set the structure and rules, tested the app, and reviewed the code.
