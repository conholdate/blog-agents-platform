# Changelog

All notable changes to this project are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

### Added
- **Server-checked PIN lock for the whole dashboard.** The old edit PIN was hard-coded in the browser code, and the write endpoints accepted anyone. Now the server checks the PIN, sets a signed cookie that lasts 7 days, and checks that cookie on every page and API call.
  - The editor PIN (`DASHBOARD_EDITOR_PIN`) can edit rows, run scans and open Repo Doctor fix PRs. An optional viewer PIN (`DASHBOARD_VIEWER_PIN`) is read-only.
  - The weekly Repo Doctor workflow now authenticates with `REPO_DOCTOR_WEBHOOK_SECRET`
- **Dark theme by default.** Light mode is still available from the header toggle and is remembered once picked
- **CI/CD Status: clearer failure detail and run numbers** — failure detail now names the step that was running when a runner died, instead of "Unknown step", with GitHub's reason ("Runner was shut down", "Runner lost connection", "Stopped mid-step"). For blog.aspose.com pipeline runs it also links the automatic failure report and shows its peak memory. Runs and deployment cards show the run number, e.g. `#192`
- **CI/CD Status UI overhaul** — each run now shows whether it was scheduled or manual, a comment derived from its jobs (e.g. "Skipped - No changes found", "Failed at job2 / build-global", "Last build failed - Change check skipped"), and a duration bar so long runs stand out. Runs can be filtered by status, filter counts reflect the other active filters, and the run windows behind the cards and averages are labelled. Below 1280px, runs show as stacked cards instead of a sideways-scrolling table. The screen also checks for new data every 5 minutes while visible and shows when it last checked
- **Scheduled times in GMT+5 on CI/CD Status** — next-run times and schedule descriptions now show GMT+5, with UTC on hover, and deployment cards show the time instead of only "in 5h". A new runs table column shows when each run started and, for scheduled runs, how late GitHub started it
- **Build version in the sidebar** — bottom of the left panel (and the mobile menu) shows e.g. `v2026.10.14 · 7501768` / `Updated 6:31 PM GMT+5`, stamped automatically at each Vercel build from the build time (GMT+5) and commit id; shows `dev` locally. The desktop sidebar is now sticky so it stays visible on long pages
- **Repo Doctor: no dead links in fix previews** — prompted by an `EMPTY_TARGET` preview whose LLM-invented URL 404'd (caught in human review, never committed). `EMPTY_TARGET` now picks only from ~20 live posts shortlisted from the domain's sitemap; `EMPTY_TARGET`, `MALFORMED_TARGET` and `CHAINED_REDIRECT` fixes must load (HTTP 200) or fall back to manual with a reason; AI-written `INVALID_JSON` lines are rejected if they change anything but punctuation
- **Repo Doctor** — new agent that scans a domain's redirects file (`Redirects.json`) for 6 deterministic issue types (duplicate keys, invalid JSON, empty/malformed/self-loop/chained redirects), phrases explanations via an internal LLM gateway (never used to decide what's broken), and offers a two-step Fix It flow — preview the exact diff, then confirm to open a PR. No fix is ever auto-merged. Runs on manual click, a weekly cron, and an opt-in on-commit webhook per content repo. Rolled out to all 6 domains, each verified against its real file first
  - Durable Fix Log (Google Sheet) of confirmed fixes, shown on a new "Fixed" tab in the UI, and an in-app "How it works" panel
  - A standalone `public/repo-doctor-internals.html` deep-dive guide, linked from the in-app panel, covering the full mechanism in more technical detail than fits in the UI
  - Found and fixed two real bugs live during rollout: GitHub's Contents API silently omitting inline content for files over ~1MB, and self-loop/chain detection stripping *any* redirect target's host instead of only the domain's own — the latter had already produced a live false positive in `blog.conholdate.com`, which would have deleted a real working redirect if fixed
- **CI/CD Status** dashboard screen (Workflows agent) — read-only GitHub Actions viewer: deployment status cards per environment/provider, cron schedules parsed from workflow YAML and folded into the matching card, a 14-day daily runs chart, a filterable run history table, and on-demand failed job/step lookup. Not an AI agent, no Sheet involved
- **Translation Agent** dashboard screen — reads the consolidated translation scan sheet (one tab per domain + a shared `history` tab): "Missing Translations" view (post, author, missing/extra language chips) and a "History" view (`pending`/`partial`/`completed` status per post), with product/language filters, search, and sortable columns
- Translation Agent card on the Overview "This Domain" view and a Translations column group on the "All Domains" table
- GitHub Actions workflow (`.github/workflows/url-validator.yml`) to run URL Validator on a daily schedule or on demand, across all 6 domains via a matrix job that checks out each domain's content repo
- `--domain` flag on the url-validator CLI to select one of the 6 supported domains, resolving content dir and sheet ID from per-domain env vars instead of manual swapping
- Consolidated spreadsheet mode (`URL_VALIDATOR_SPREADSHEET_ID`): one persistent tab per domain, updated in place each run instead of creating new dated tabs, plus a shared `History` tab with one summary row per run
- `--prepare-sheet` flag to idempotently create the consolidated spreadsheet's domain tabs + History tab ahead of the first real run
- Dashboard URL Validator screen now reads and writes the consolidated spreadsheet when `URL_VALIDATOR_SPREADSHEET_ID` is set (results, summary, status, and the "Run Scan" trigger), matching the CLI/CI behavior instead of the legacy per-domain dated tabs
- "Open Sheet" links deep-link to the active domain's tab (`#gid=`) instead of the spreadsheet root
- CI workflow (`.github/workflows/ci.yml`) running `pytest`, `eslint`, and `tsc` on every push/PR to main
- Retry with exponential backoff on Sheets writes (Python CLI and TS dashboard), and server-side validation of keyword brief `status` values against `STATUS_OPTIONS`
- Vitest test suite for the dashboard (previously none): `lib/workflows/workflows.test.ts` and `lib/repo-doctor/repo-doctor.test.ts`, wired into `ci.yml` alongside lint/tsc

### Changed
- **Translation screen: 72 h settling wait** — the translation agent now holds a post back until its English has gone 72 h without an edit (new Ready After column). The Queue tab marks waiting rows with an hourglass and a "Ready in 1d 4h" countdown, shows Ready Now / Waiting counts, adds a Waiting status filter, and numbers only ready rows in the work order, as the translation run does. Urgent and ISSUE rows never wait. Waiting is worked out from Ready After against the current time and refreshes every minute, so it doesn't go stale between scans like the sheet's "Waiting until" note
- **Translation screen rebuilt for the persistent translation queue** — the translation agent's sheet became a long-lived queue on 18 Nov 2026 (new Priority, Missing Since, Days Missing, Source, Notes, Comments columns; Count / Target Translations renamed; EXTRA rows moved to a `cleanup` tab), which left the screen showing zero counts and no languages. The Queue tab now shows each open row's place in the translation runs' work order (Priority, first in first out, OUTDATED newest post first), its issue (MISSING / OUTDATED / ISSUE), status (Queued, In progress, On hold, Invalid), days open, and expandable notes and run comments. New Cleanup tab for junk files; History reads the new columns; blog.groupdocs.com is labelled report-only. Overview shows Missing / Retranslate / Completed instead of an always-zero Pending, and only MISSING rows turn a domain amber
- Reorganized `dashboard/components/dashboard/` and `dashboard/lib/` into one subfolder per agent (`optimization/`, `translation/`, `url-validator/`, `workflows/`, `repo-doctor/`), mirroring the existing per-agent structure already under `app/api/` — a new agent's files never touch another agent's
- Split the oversized `Overview.tsx` (849 lines) and `Workflows.tsx` (523 lines) into focused per-view components (`overview/{Overview,SingleDomainView,AllDomainsView}`, `workflows/{Workflows,DeploymentCards,ScheduledWorkflowsList,RunsTable}`)

### Fixed
- **CI/CD Status: commented-out schedules no longer show as upcoming runs** — the schedule reader now only counts real `- cron:` entries, so a workflow whose schedule is commented out (blog.aspose.com Ceph Staging) stops showing a next run
- CI/CD Status showing misleading statuses — the deployment card accent disappeared in dark mode, cancelled runs read as green, `startup_failure` wasn't counted as failed, no-change runs counted as successful deploys, and a failed failure-detail lookup claimed no detail was available
- CI/CD Status runs table clipping its Updated and GitHub link columns on laptop screens
- Overview hiding a failing production or staging deploy behind a newer healthy one on another provider — a failing deploy now takes priority
- CI/CD durations reading as "173m 52s" — they now show as `2hr 54m`, `31m` or `20s`, on the CI/CD Status screen and the Overview
- CI/CD Status showing the previous domain's data when a slow response arrived after switching, and hiding the cards, chart or schedules without explanation when they failed to load
- CI/CD Status accessibility: failed table rows can now be expanded by keyboard, faint text has more contrast, and links and the refresh button have accessible names
- Overview "All Domains" view showing no data in production — `/api/overview/all` was self-fetching its own API routes via `NEXT_PUBLIC_BASE_URL`, which falls back to `http://localhost:3000` when unset; that fallback doesn't exist inside a Vercel serverless function, so every sub-fetch failed silently and every domain rendered blank. Each tool's summary logic was extracted into a shared `lib` function (`getKeywordSummary`, `getOptimizationSummary`, `getUrlValidatorSummary`, `getTranslationSummary`) and `/api/overview/all` now calls them in-process instead — no HTTP round trip, works identically in dev and production
- Spurious "AbortError: signal is aborted without reason" surfacing in the dev console when switching domains quickly on Overview — passing an explicit reason to `controller.abort()` and checking `signal.aborted` instead of the rejection's `.name` (which stops matching once a reason is supplied)
- 4 stale url-validator tests asserting the old `/zh-tw/` URL prefix for zh-hant content, instead of the current `/zh-hant/` prefix the site actually uses
- All 7 dashboard ESLint errors and 3 warnings (dead code, `let`/`const`, justified effect patterns)
- `pytest` was missing from `requirements.txt` entirely (only ever installed ad-hoc locally)

---

## [0.6.0] — 2026-06-05

### Added
- All-domains overview stats on the Overview section (live data across all 6 domains)

### Changed
- Server-side cache TTL increased for better performance under repeated loads
- Optimization Agent UI and priority logic improvements

---

## [0.5.0] — 2026-06-04

### Added
- **Optimization Agent** — live SEO optimization queue with priority scoring, per-product/URL filters, and optimized posts log

### Changed
- Priority formula improved for more accurate ranking
- Default row ordering restored to original sheet sequence

---

## [0.4.0] — 2026-05-22

### Added
- Generated Blog Posts tab in Keyword Agent — compact tile grid view

### Changed
- Keyword card visual polish — score color coding per threshold band
- Compact card grid layout improvements
- Keywords auto-sorted by score on load (manual reordering removed)
- Updated column structure for keyword agent sheet

---

## [0.3.0] — 2026-05-15

### Added
- Server-side in-memory cache with manual Refresh buttons per section
- Agent metrics logging after each URL Validator scan

### Changed
- URL Validator UI — updated theme, brand logos, colour-coded results
- Sections renamed from "editors" to "agents"; Post Generation Agent placeholder added
- `SHEET_ID_*` env vars renamed to `KEYWORD_AGENT_SHEET_ID_*` across all domains
- noindex/nofollow meta tags added to prevent search engine indexing
- Removed `zh-hant` language alias from URL Validator rules

### Fixed
- Stale env var hint text in URL Validator UI

---

## [0.2.0] — 2026-05-07

### Added
- **URL Validator** integrated into dashboard UI — run scans and view colour-coded results per domain
- Brand logo assets in dashboard header

### Changed
- Renamed "Keywords Editor" to "Blog Team Dashboard"
- Redirect rules and bug fixes across sections
- Full pytest test suite for URL Validator (`test_main.py`)

---

## [0.1.1] — 2026-04-22

### Added
- `url-validator/` — standalone Python 3 CLI for scanning blog post frontmatter
  - Detects 8 URL error types (`MISSING_URL`, `MISSING_TRAILING_SLASH`, `WRONG_PRODUCT`, `DATE_BASED_URL`, `URL_TOO_SHORT`, `LANG_CODE_MISMATCH`, `URL_MISMATCH_WITH_ENGLISH`, `NO_ENGLISH_BASE`)
  - Writes colour-coded report to Google Sheets (daily tab + summary tab)
  - Terminal progress output during scan
  - `VALIDATION_RULES.md` documenting all rules

---

## [0.1.0] — 2026-04-15

### Added
- Initial monorepo structure: `dashboard/` + `url-validator/`
- **Blog Team Dashboard** — Keyword Agent section
  - Google Sheets API v4 integration via service account
  - Multi-domain support — 6 brand domains (Aspose, GroupDocs, Conholdate + Cloud variants)
  - Product tab bar per domain
  - Collapsible keyword brief cards with platform-coloured banners
  - PIN-protected edit drawer (RowDrawer) with batch cell update
  - Row reordering (Save Order / Discard) via `batchUpdate`
  - Mobile-responsive layout with hamburger sidebar
  - Domain switcher with race condition fix for fast switching
  - "Open Sheet" direct link from the tab bar
  - Dark theme shell (slate-800 page, slate-900 header)

[Unreleased]: https://github.com/conholdate/blog-agents-platform/compare/v0.6.0...HEAD
[0.6.0]: https://github.com/conholdate/blog-agents-platform/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/conholdate/blog-agents-platform/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/conholdate/blog-agents-platform/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/conholdate/blog-agents-platform/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/conholdate/blog-agents-platform/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/conholdate/blog-agents-platform/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/conholdate/blog-agents-platform/releases/tag/v0.1.0
