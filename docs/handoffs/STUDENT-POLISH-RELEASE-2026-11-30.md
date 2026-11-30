# Approved student polish release — 30 November 2026

Owner explicitly requested publishing to the main website and GitHub after approving the redesigned postcard.

Changes: landscape 1600×1000 cream/pastel postcard with flowing garden background, prominent Thank you and personalization; matching SVG preview/PNG export; full-width mobile guiding paragraphs with audio/practice controls below; English-only display across student modules and per-item optional Thai readings; preference for installed male English speech voices; vivid pastel textured student banners and quiz button illustration previously approved in preview. Visitor metadata, OG/LINE functions, database/auth/RLS, dependencies and free-tier setup preserved.

Based on GitHub main 7ce10d4 (fetched before changes). Only 25 reviewed student files transferred from preview; no wholesale snapshot overwrite. Branch codex/student-polish-2026-11-30. No secrets, environment files, node_modules, build outputs, local notes or visitor details included.

Validation: TypeScript, oxlint, 246 tests in 40 files, production build, git diff --check passed. Logs outside Git: .tmp/student-polish-release-2026-11-30. Production build served on new local origin4196 to avoid stale preview. Browser checked 360/390/768/1024/1440: landscape, no page overflow, no text outside SVG. Personalized browser PNG downloaded and visually inspected, 1600×1000, correct redesigned artwork. Existing public/team permission regression tests passed. No live accounts or database mutations performed.

Male speech selection is device-dependent: system English fallback remains when no recognized male voice exists. Personal visitor/student names remain as entered regardless of interface language.

Deployment: via existing GitHub→Cloudflare Pages integration. Final commit/PR/deployment evidence will be retained in the workspace handoff. Future agents must fetch main before editing and preserve this release.
