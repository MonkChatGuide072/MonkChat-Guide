# Approved phone photo card and gentle reading release — 30 November 2026

Owner explicitly authorized publication to the main website and GitHub after reviewing these previews.

Phone photo mode: dedicated full-screen button hides editor/navigation; native modal + browser fullscreen where supported. Card fills responsive viewport, rotates90degrees when viewport remains portrait, and uses large English text with shared garden illustration/palette. Controls fade, tap restores them, close/Escape restores editor/focus/scrolling. Both visitor/guide60-character names verified without clipping at360,390,768,1024,1440 widths. Existing1600×1000 PNG design/export preserved. Unsupported mobile fullscreen APIs retain a full-web-viewport dialog; browser chrome removal cannot be guaranteed on every phone.

Reading: natural/neural/enhanced/premium known male English voices preferred; same voice per reading; rate0.88 for sentences/0.90 for short terms, pitch1. Sentence segmentation preserves punctuation and common honorifics, queues in the user gesture, ignores stale callbacks and cancels remaining speech on error. Four student speech entry points share it; recorded guided tracks unchanged. Actual timbre depends on installed device voices and has not been certified as a professional narrator on every device.

Verified combined tree: TypeScript, lint,257tests44files, production build, diff passed. Browser full-screen landscape844×390 and portrait390×844 screenshots inspected, stage covers viewport, English has no Thai, names preserved on close and tests cover unsupported fullscreen/closing/escaping/literal text safety. Logs .tmp/gentle-reading-2026-11-30 and .tmp/phone-photo-card-2026-11-30.

Based on latest main36128a7; PWA NetworkFirst, automatic update registration, legacy migration helper and cache headers preserved. No package, paid API, database/auth/RLS, visitor content or storage changes. Unrelated root modifications and .tsbuild excluded. Only reviewed source and handoff documentation are committed.

Deployment via existing GitHub→Cloudflare integration. Final references recorded in workspace HANDOFF.md. Future agents must fetch main; never overwrite this tree with older4194preview.
