# Approved phone photo card and gentle reading release — 30 November 2026

Owner authorized GitHub and production publication. Read docs/handoffs/PHONE-PHOTO-VOICE-RELEASE-2026-11-30.md. Full-screen responsive phone card for photographs (automatic landscape layout, hidden controls/editor, names/date/palette); gentle sentence-level male-voice preference across4 speech entry points. Existing PNG and recorded audio unchanged. Combined257tests44files/type/lint/build/diff and phone UI checks passed. Device-specific voice quality and fullscreen support still apply. Keep latest PWA freshness/migration fixes intact; do not copy old4194snapshot over main.

---
# Latest web release checks — 30 November 2026

PWA freshness fix: online HTML is NetworkFirst with no browser-cache reuse; no index.html precache/fallback; integrated automatic PWA registration and update checks on open/return/online; no prompt per owner decision. HTML and sw.js revalidation headers set. Offline previously visited pages remain available. Do not restore the old bare registerSW.js/precached-index config from old preview4194. See docs/handoffs/WEB-FRESHNESS-2026-11-30.md. 249 tests42files/type/lint/build/diff and local A→B→offline simulation passed. Existing data/auth/visitor designs unchanged.

---
# Current approved release — 30 November 2026

Owner authorized production and GitHub publication of the latest student improvements. Read docs/handoffs/STUDENT-POLISH-RELEASE-2026-11-30.md. Cream/pastel flowing garden thank-you postcard is landscape1600×1000 in preview and PNG; student EN hides Thai, TH reading cues are opt-in; mobile text is full-width with controls below; male English voices preferred when available; banners and quiz illustration updated. 246 tests40files/types/lint/build/diff passed. Existing metadata/OG, visitor flow, database/auth and dependencies preserved. Fetch main before editing; no force push or restoring older snapshots.

---
Previous release history:

# MonkChat Guide — approved release, 28 November 2026

Owner approved publishing the complete verified Codex preview to GitHub and production. This release restores the approved eight-chapter branching story game and mobile navigation that stale c874461 had replaced, and includes the latest student UI changes.

- Student module order: vocabulary, games, phrases/tools, videos/resources, thank-you cards.
- Student mobile header account icon opens the existing sign-in/register form in a themed card; anonymous users may practise immediately. Existing profile, validation, approval and role isolation stay in place.
- Soft one-hue-per-page palette; compact illustrated banners and larger headings.
- Eight new chapter MENU covers match the cute banner style. All seated cover figures use chairs. In-game artwork and route outcomes stay unchanged.
- Visitor statistics ribbon, location/map order, outdoor participation wording, two meditation pages and fullscreen crystal timer summary are retained.
- No new runtime AI API, paid service, database schema, auth policy or package changes.

Verification: types, lint, 233 tests / 39 files (including existing GitHub tests), production build, diff check. Relevant UI checked at 360,390,768,1024,1440px. Public and team/account isolation tests pass. No production account was created for this release.

Single editor only. Before further edits, fetch/pull current main; do not restore c874461 or an older local checkout over this release. Keep CURRENT_SCOPE and owner instructions authoritative. Source is the verified snapshot from Codex preview at 127.0.0.1:4193. Cloudflare should deploy the same reviewed Git commit. No secrets, env files, node_modules, local logs or temporary credentials are committed.
