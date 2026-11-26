# Blog Agents Platform — Implementation Plan

**Last updated:** 2026-09-26  
**Monorepo:** [github.com/conholdate/blog-agents-platform](https://github.com/conholdate/blog-agents-platform)  
**Maintained by:** Shoaib Khan

---

## Monorepo Overview

```
blog-agents-platform/
├── dashboard/           # Web control center — Next.js app (Live on Vercel)
└── url-validator/       # URL Validator — Python CLI (also runs via the platform)
```

Each agent and tool is self-contained and deployed independently. Google Sheets is the shared data layer — agents write output to Sheets, the platform reads and displays it.

---

## 1. Blog Agents Platform (Dashboard)

**Folder:** `dashboard/`  
**Live:** [Blog Agents Platform](https://blog-agents-platform.vercel.app)  
**Stack:** Next.js 16 · Tailwind CSS v4 · Google Sheets API v4 · Vercel  
**Status: Active / Production**

### What It Does

The web control center for all blog agents. AI agents run autonomously and write output to Google Sheets — the platform reads those Sheets and lets the team monitor, review, and act on the output. Left sidebar navigation across 6 brand domains (Aspose, GroupDocs, Conholdate + Cloud variants) with sections for each agent: Overview, Keyword Agent, Post Generation Agent, Translation Agent, Optimization Agent, URL Validator, CI/CD Status, Repo Doctor.

---

### Features Completed

#### Core Data Layer
- [x] Read Google Sheets via service account (Google Sheets API v4)
- [x] Multi-domain support — 6 sheets mapped to 6 brand domains
- [x] Dynamic product tab listing per domain
- [x] Empty row filtering — rows with all blank cells are excluded
- [x] Multi-delimiter parsing for bullet fields (`|` and newline / Alt+Enter)
- [x] "Open Sheet" link — direct link to the Google Spreadsheet from the tab bar

#### Dashboard Shell
- [x] Left sidebar navigation — Overview, Keyword Agent, Translation Agent, Optimization Agent, Post Generation Agent, URL Validator, CI/CD Status, Repo Doctor
- [x] Active section highlighted with left accent border
- [x] Mobile sidebar as hamburger-toggled overlay drawer
- [x] Domain switcher pills in sticky header — always visible across all sections
- [x] Section switching resets keywords state (tabs, rows, errors)
- [x] "Blog Agents" branding in header

#### Overview Section
- [x] Keywords stats card — pending / ok / rejected counts + per-product progress bars (live data)
- [x] Translation Agent card — Missing / Retranslate / In Progress / Completed counts (live data)
- [x] WIP placeholder cards for Post Generation Agent (Optimization Agent and URL Validator are also live, predating this list)
- [x] "View →" link navigates directly to the relevant section
- [x] `/api/sheets/[domain]/summary` endpoint — fetches all tabs in parallel, returns status counts
- [x] "All Domains" toggle — cross-domain table (Keywords / Translations / Optimization / URL Validator columns), each cell links into that domain + section
- [x] Fixed: `/api/overview/all` returned no data in production — it was self-fetching its own API routes over an unset `NEXT_PUBLIC_BASE_URL` (falling back to a `localhost:3000` that doesn't exist inside a Vercel serverless function). Summary logic was extracted into shared `lib` functions (`getKeywordSummary`, `getOptimizationSummary`, `getUrlValidatorSummary`, `getTranslationSummary`) and called in-process instead

#### Translation Agent
- [x] Reads the consolidated scan sheet (`TRANSLATION_SCAN_SHEET_ID`) — one persistent queue tab per domain plus shared `cleanup` and `history` tabs
- [x] 2026-11-20: rebuilt for the persistent queue (the 18 Nov schema change had left the screen showing zeros)
- [x] "Queue" tab — work order (#) mirroring the agent, Priority, Issue (MISSING / OUTDATED / ISSUE), Status (Queued / In progress / On hold / Invalid), days open, expandable Notes / Comments
- [x] 72 h settling wait — waiting rows marked with a live countdown from `Ready After`; Ready Now / Waiting counts; Urgent and ISSUE rows exempt
- [x] "Cleanup" tab (EXTRA junk files) and "History" tab (closed rows, run comments); blog.groupdocs.com labelled report-only
- [x] Issue chips, status / product / language filters, URL / product / author search, sortable columns
- [x] Work-order and settling rules unit-tested (`lib/translation/queueOrder.test.ts`)
- [x] "Open Sheet" link, manual Refresh (bypasses cache)
- [x] `/api/translation/[domain]` and `/api/translation/[domain]/summary` endpoints

#### WIP Placeholder
- [x] Section icon, label, "Coming Soon" badge, description per section
- [x] Shows active domain name

#### Navigation & Shell
- [x] Domain switcher in top nav (Aspose, Aspose Cloud, GroupDocs, GroupDocs Cloud, Conholdate, Conholdate Cloud)
- [x] Product tab bar per domain (Words, Cells, PDF, etc.) — Keyword Agent section only
- [x] "All Missing Topics" tab separated from product tabs, shown with a message + link to open in Sheets
- [x] Race condition fix for fast domain switching (cancelled flag pattern)
- [x] Dark theme shell (slate-800 page, slate-900 header)
- [x] Mobile-responsive layout — scrollable nav, responsive padding

#### Card Display
- [x] Card grid replacing flat table view — one card per brief
- [x] Collapsible cards — collapsed by default, first card expanded on load
- [x] Banner always visible — shows product, category, sub-category, platform tags
- [x] Post title shown inline in banner when card is collapsed
- [x] Platform-colored banners — `.NET/C#` purple, `Java` maroon, `Python` blue, `C++` blue, `Node.js` green
- [x] Brand color fallback when no platform match (Aspose blue, GroupDocs green, Conholdate orange/purple)
- [x] Expanded body — title, status badge, keywords (primary / secondary / long-tail / semantic), content brief (persona + angle), outline, editorial notes
- [x] Keywords colour-coded by type (secondary blue, long-tail orange, semantic teal)
- [x] Outline and Editorial Notes displayed side by side (2/5 outline, 3/5 notes)
- [x] Full outline shown — no item cap or truncation

#### Editing
- [x] Server-checked editor/viewer PINs with a signed session cookie (replaced the client-side PIN in 2026-11)
- [x] Right-side edit drawer (RowDrawer) with all editable fields
- [x] Read-only info section in drawer (brand, product, run ID, generated date, etc.)
- [x] Editable fields: Status, Title, Primary Keyword, Secondary/Long-tail/Semantic Keywords, Persona, Angle, Outline, Editorial Notes, Selected Platform
- [x] Bullet fields stored as pipe-separated in sheet, edited as one-per-line in textarea
- [x] Batch cell update — only changed fields are written to the sheet
- [x] Close drawer on Escape key or backdrop click
- [x] Editing correctly targets sheet row regardless of unsaved UI reorder (row carries its `_rowIndex`)

#### Row Reordering
- [x] Up/Down arrow buttons on each card banner
- [x] Instant UI reorder — no API call on each move
- [x] Save Order / Discard bar appears when order has been changed
- [x] Save Order — writes all rows to new positions in one batch API call (`batchUpdate`)
- [x] Discard — restores original order without touching the sheet

#### Deployment & Ops
- [x] Deployed on Vercel, auto-deploys on push to `main`
- [x] Environment variables managed in Vercel dashboard
- [x] Multi-remote git setup — GitHub org (`conholdate`), GitHub personal (`shoaibkhan-aspose`)

#### CI/CD Status (Workflows agent)
- [x] Read-only GitHub Actions viewer — not an AI agent, reads live via `GITHUB_READONLY_TOKEN` (no Sheet involved)
- [x] Deployment status cards per (environment, provider) combo, classified from workflow display names (`prod`/`stag`, `aws`/`ceph`)
- [x] Cron schedules parsed from each workflow's YAML (`- cron:` list entries regex-extracted, so commented-out schedules don't count, since GitHub's API doesn't surface them on the run/workflow-list endpoints) and folded into the matching deployment card as "next scheduled run"; leftover non-deploy schedules shown separately
- [x] 14-day daily runs chart, zero-filled, with average build time
- [x] Run history table with status/env/provider + per-workflow filters; counts reflect the other active filters; stacked cards below 1280px
- [x] Scheduled/manual trigger tag and duration bar on each run
- [x] Per-run comment derived from its jobs (`describeRun`). GitHub reports a no-change run as plain `success`, so the summary and runs routes fetch each completed run's jobs (up to 40 calls per domain on a cold cache, batched and cached 6h) and report those runs as `skipped`, which keeps them out of success counts and averages
- [x] Scheduled times in GMT+5 with UTC on hover; runs table shows when each run started and how late GitHub started scheduled runs (cron slot derived server-side, since GitHub doesn't record it)
- [x] Failed job/step detail for a clicked failed run, read from the same cached job data as the comments. When a runner dies mid-step it shows the step that was running and GitHub's reason from the job's annotations ("Runner was shut down", "Runner lost connection", "Stopped mid-step"), and for blog.aspose.com it links the pipeline's failure report and shows its `Peak memory` notes
- [x] Run numbers (`#192`) on runs and deployment cards
- [x] Refresh every 5 minutes while visible, a "Checked" time, stale-response protection when switching domains, and notices when the summary or schedules fail to load
- [ ] Scheduled deploys start hours after their cron time (5-8 hours as of Nov 2026). Trial running since 2026-11-04: `blog.conholdate.cloud` staging moved to `37 1 * * 1-5`, with its production workflows left on the hour for comparison. Review around 2026-11-11, then roll out or move to an external scheduler calling `workflow_dispatch` (which needs the deploy YAMLs' `check-changes` condition changed)
- [x] Overview card + "CI/CD" column group on the All-Domains table
- [x] Split into `Workflows.tsx` (orchestrator) + `DeploymentCards`/`ScheduledWorkflowsList`/`RunsTable` (owns its own filter/expand state) to keep individual files a manageable size

#### Repo Doctor
- [x] Scans a domain's `Redirects.json` for 6 deterministic issue types (`DUPLICATE_KEY`, `INVALID_JSON`, `EMPTY_TARGET`, `MALFORMED_TARGET`, `SELF_LOOP_REDIRECT`, `CHAINED_REDIRECT`) — detection is pure functions over raw text, no network/LLM involved in deciding what's broken
- [x] LLM (internal "Professionalize" OpenAI-compatible gateway) phrases explanations and, for 2 issue types, drafts replacement text — always re-validated (`JSON.parse`) before it can be shown, let alone committed; degrades to plain rule-based wording if the gateway isn't configured
- [x] Two-step Fix It flow: preview computes and shows the exact diff with zero GitHub writes; a separate Confirm step re-fetches to guard against a race, then branches/commits/opens a PR reusing the exact previewed patch (never re-drafted). PRs are never auto-merged
- [x] Durable Fix Log (Google Sheet, `REPO_DOCTOR_LOG_SHEET_ID`) — one row appended per confirmed fix (type, source key, before/after, raw line, file, PR link), read back on a "Fixed" tab in the UI
- [x] In-app "How it works" panel covering triggers, all 6 issue types, the two-click flow, and the safety properties, plus a linked standalone deep-dive guide (`public/repo-doctor-internals.html`)
- [x] Triggers: manual "Run Scan", weekly GitHub Actions cron (`repo-doctor.yml`), and an opt-in on-commit webhook per content repo (shared-secret authenticated)
- [x] Rolled out to all 6 domains (blog.aspose.com, blog.aspose.cloud, blog.groupdocs.com, blog.groupdocs.cloud, blog.conholdate.com, blog.conholdate.cloud), each verified against its real file before being added to `repo-doctor-config.ts`
- [x] Two real bugs found and fixed during that rollout, both covered by regression tests: GitHub's Contents API silently omitting file content over ~1MB (`fetchFileContent`'s raw-format fallback), and self-loop/chain detection stripping *any* host instead of only the domain's own — which had already produced one live false positive in `blog.conholdate.com` before it was caught
- [x] Live end-to-end: real PRs opened and merged against `aspose/aspose-blog` during development (e.g. #150, #151, #152)
- [x] No dead links in fix previews (2026-10-14, after a human reviewer caught an LLM-invented `EMPTY_TARGET` URL that 404'd): `EMPTY_TARGET` now picks only from ~20 live posts shortlisted from the domain's `/en/sitemap.xml`; `EMPTY_TARGET`, `MALFORMED_TARGET` and `CHAINED_REDIRECT` previews must load (HTTP 200) or fall back to manual; LLM `INVALID_JSON` lines are rejected if they change anything but punctuation

---

### Planned / Pending

#### Near Term
- [ ] **Repo Doctor: dead-target check as a scheduled job (high priority)** — fix previews now refuse dead URLs, but a scan still can't tell which *existing* redirects point to pages that 404. Checking thousands of targets on every scan would be slow and hammer the blogs, so this needs its own scheduled job (e.g. weekly, throttled, results cached/logged) that reports a new `DEAD_TARGET` issue type. A dead target is also what blocks a `CHAINED_REDIRECT` fix today ("this chain ends at a dead page")
- [ ] **GitLab push** — remote added but push via HTTPS + PAT not yet confirmed working
- [ ] **Search / filter** — filter cards by title, keyword, or status without leaving the page
- [ ] **Status filter** — quick-filter buttons to show only `pending`, `ok`, or `rejected` cards

#### Medium Term
- [ ] **Bulk status update** — select multiple cards and change status in one action
- [ ] **Add new row** — create a new brief entry from the UI (currently sheet-only)
- [ ] **Delete row** — soft-delete or remove a brief from the UI
- [ ] **"All Missing Topics" card view** — currently shows a fallback message; could be rendered as a simplified card grid
- [ ] **Repo Doctor: batch "Fix All" PRs** — deliberately deferred; V1 is one PR per issue only, to avoid the added complexity of a batched-commit flow before there's a real need for it
- [ ] **Repo Doctor: on-commit webhook enablement** — the workflow file and dashboard endpoint exist, but no content repo has actually turned it on yet (manual scans + the weekly cron are considered sufficient for how infrequently `Redirects.json` changes)
- [ ] **Repo Doctor: beyond `Redirects.json`** — the architecture (per-issue `filePath`, a `File` column already in the Fix Log) is shaped to support scanning more than one file per domain, but `repo-doctor-config.ts` only wires up a single file today; extending it needs a concrete second file/rule type in mind, not built speculatively
- [ ] **Repo Doctor: cross-domain Overview table** — its card is "This Domain" only for now; not yet a column group on the All-Domains table like the other agents

#### Longer Term / Nice to Have
- [ ] **Virtual scrolling / pagination** — for sheets with 100+ rows, avoid rendering all cards at once
- [ ] **Notifications** — alert the team when a brief status changes
- [ ] **Role-based access** — differentiate read vs. edit permissions per domain or product

---

### Architecture Notes

| Layer | Detail |
|---|---|
| Frontend | Next.js 16 App Router, client components for interactivity |
| API routes | `/api/sheets/[domain]/tabs` · `/api/sheets/[domain]/[tab]` · `/api/sheets/[domain]/[tab]/move` |
| Sheets lib | `lib/sheets.ts` — `getSheetTabs`, `getSheetRows`, `saveSheetRows`, `reorderRows` |
| Config | `lib/config.ts` — domain → sheet ID map, brand colors, platform colors |
| Auth | Google service account JSON in env var `GOOGLE_SERVICE_ACCOUNT_JSON` |

---

## 2. URL Validator

**Status: Development Phase — not production ready**  
**Stack:** Python 3 · Google Sheets API (gspread) · CLI

### What It Does

Scans blog post frontmatter files for URL issues and writes a colour-coded report to a Google Sheet. Currently supports **blog.aspose.com** only.

### Error Types Detected

| Error | Description |
|---|---|
| `MISSING_URL` | No `url` field in frontmatter |
| `MISSING_TRAILING_SLASH` | URL doesn't end with `/` |
| `WRONG_PRODUCT` | URL product segment doesn't match post's folder |
| `DATE_BASED_URL` | URL uses `/YYYY/MM/DD/slug/` instead of `/product/slug/` |
| `URL_TOO_SHORT` | Too few path segments |
| `LANG_CODE_MISMATCH` | Translated file has wrong language prefix |
| `URL_MISMATCH_WITH_ENGLISH` | Translated URL slug differs from English base |
| `NO_ENGLISH_BASE` | Translated file exists but `index.md` missing |

### Features Completed

- [x] Frontmatter scanner for all product and post directories
- [x] All 8 error types detected and reported
- [x] Output written to Google Sheets — daily full-issue tab + summary tab
- [x] Color-coded by error type in the sheet
- [x] Terminal progress output during scan
- [x] Unit tests (`test_main.py`)
- [x] Setup documented in README

### Planned / Pending

- [ ] **Multi-domain support** — extend to GroupDocs and Conholdate blog repos
- [ ] **CI/CD integration** — run automatically on a schedule (GitHub Actions / cron)
- [ ] **Web UI** — view scan results from a browser instead of only via Google Sheets
- [ ] **Auto-fix mode** — fix `MISSING_TRAILING_SLASH` and similar simple issues automatically
---

## New Tool Checklist

When adding a new tool to the monorepo:

1. Create a folder at repo root: `mkdir my-new-tool`
2. Build the tool inside it
3. Add a `README.md` with setup, usage, and status
4. Add the tool to the root `README.md` and this plan
5. Deploy on Vercel — set **Root Directory** to `my-new-tool/` during import
6. Add env vars to Vercel dashboard
