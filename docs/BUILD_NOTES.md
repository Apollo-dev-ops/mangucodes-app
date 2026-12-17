# Build notes (internal)

Project dir: /home/ubuntu/mangucodes (Expo SDK 58, RN 0.88, React 19, NativeWind, tRPC, Drizzle/MySQL).

Key decisions:
- Mobile app only; Manus OAuth from starter (constants/oauth startOAuthLogin).
- Theme: ink #0C0C0D, paper #ECE6D7, cream #FBF8EF, lime #C6F432, cobalt #2F44D8, muted #5C594F, line #D9D2C2, code #141416.
- Fonts installed: @expo-google-fonts/fraunces (Fraunces_300Light, _400Regular, _500Medium, _600SemiBold, _400Regular_Italic), space-grotesk (SpaceGrotesk_400Regular/_500Medium/_600SemiBold/_700Bold), jetbrains-mono (JetBrainsMono_400Regular/_500Medium/_700Bold).
- Schema in drizzle/schema.ts: users + profiles, learning_paths, lessons, enrollments, lesson_progress, problems, practice_submissions, contests, contest_registrations, contest_standings, projects, club_events, event_registrations, communities, community_memberships, posts, comments, post_votes, notifications, support_tickets, resources, reports, releases, seed_meta.
- Shared XP/levels/streak: shared/levels.ts (lesson 25, problem 60, project 100, post 10, answer 8, accepted 40; levels Explorer 0, Builder 250, Craftsman 600, Engineer 1200, Architect 2000, Principal 3200).
- Seed content: server/seed/content.ts (9 members, 4 paths x 6 lessons, 12 problems, 3 contests, 5 events, 6 projects, 5 communities, 8 posts + comments, 10 resources).
- db.ts now pooled (mysql2 callback pool, idle 240s, retry readWithRetry).

## Status (2026-12-03 evening)
- Backend complete: schema, pooled db, seed runner, Judge0 service, full tRPC router, seed applied (version 2026-12-03-v1).
- All public tRPC endpoints smoke-tested: learn.paths, practice.problems, community.feed, contests.list, projects.list, events.list, communities, leaderboard.
- Client complete: design tokens, UI kit, markdown renderer, post card; welcome, onboarding, auth gate, OAuth callback; 5 tabs; path/lesson, problem workspace, contests, projects (+new/edit), events, post detail/new, leaderboard, member profile, notifications, search, support, settings, submissions, about.
- pnpm check passes. Web bundle renders; welcome/learn/practice/community QA'd via browser screenshots.
- Dev commands declared: api pnpm dev:server port 3000, metro pnpm dev:metro port 8081 (both running).
- lib/_core/api.ts getMe no longer logs expected 401s.

## Remaining
1. Authenticated QA (OAuth login) and mobile flow fixes.
2. Icon assets + logoUrl in app.config.ts; userInterfaceStyle light; splash paper.
3. Verify tab bar labels and mobile layout after data loads (screenshot tool captures before async data).
4. Final db:push/check, checkpoint commit+push origin/main.
5. Final reply <=100 words with docs/STUDY.md and plan.md links.

API route paths for client notifications links: /post/[id], /lesson/[path]/[lesson], /problem/[slug], /contest, /events, /project/[slug].

## QA session (2026-12-03 late)
- Icon assets generated from original brand SVG via scripts/generate-icons.py (cairosvg venv at /tmp/icons-venv); app.config logoUrl uploaded, adaptive bg ink, splash paper/ink, userInterfaceStyle light.
- Visual QA all 23 screens at 390x844 via Playwright + system Chromium, test session cookie for seed:victor on API host 3000 (never commit test token).
- Fixed: tab labels clipping (height 66+inset, lineHeight 13, paddingBottom +4), home/me stat cards, duplicate lesson H1 (stripLeadingH1), contest date clipping (formatDateTimeShort), leaderboard podium gap and "Warming up" copy, search page hierarchy + browse shortcuts, horizontal filter padding, inline code spacing.
- Judge smoke test: Python sum passes 3/3 hidden tests; UI submission passes and total XP label clarified.
- Interaction QA passed: support ticket, judge submission, new post, new project, event register/cancel, contest register/cancel, settings save, onboarding new user, reply, mark all read, search. All QA rows cleaned (posts/projects/tickets/submissions/notifications); Victor XP restored 1116. New user qanewmember still present (clean up).
- Search broadened: lessons content + path title, problem topic/statement, project description/techStack, post tags, profile interests.
- Event seed title changed from "Tuesday Lab..." to "Open Build Session" (DB updated too) to avoid Saturday mismatch.
- Contest registered state redesigned (no invisible outline button).
- Remaining: clean QA new user, rerun check + QA screenshot search, verify final config, checkpoint commit/push, final reply.

## Final status (2026-12-03)
- QA user, reply and all temporary QA rows removed; seed counts restored (9 users/profiles, 8 posts, 6 projects, Victor 1116 XP, welcome notification unread).
- Search results now include path titles and broader matching; verified via API.
- `pnpm db:push` reports no schema changes; `pnpm check` passes; API health and Metro both return 200.
- Launch checklist in TODO.md complete; section 8 lists deliberately deferred post-launch features.
- Next action: checkpoint commit to origin/main. No known blockers.

## Follow-up request (2026-12-03)
- User approved importing Codeforces problems and using public LeetCode problem links with titles/categories.
- Scope: external catalog entries are metadata only; do not copy LeetCode statements, tests, or solutions. Codeforces official API catalog is 11,549 problems in current response. Add source identifiers, tags/categories, external links and ensure only authored ManguCodes problems go to the local judge. External import must be idempotent.
- Preview currently renders welcome screen; Expo OAuth config values are present in resolved runtime. Need diagnose sign-in redirect separately; user previously reported Google login problem. No live deployment logs available.
- Source evidence for the requested external catalog is recorded in `docs/CATALOG_SOURCES.md`.

## External problem catalogs (2026-12-11)
- Added platform/external ID/URL/category/rating fields and a unique platform+external ID index to `problems`; schema migration is `drizzle/0002_sudden_la_nuit.sql`.
- Refreshed 11,565 Codeforces metadata rows from the official `problemset.problems` API and reimported 3,511 LeetCode metadata rows from the MIT-labeled Hugging Face snapshot on 2026-12-11. The LeetCode list is a published snapshot, not a guarantee of complete current coverage.
- Catalog entries contain titles, tags/categories, difficulty/rating, identifiers, and public links only. No external statements, examples, hints, solutions, or tests are stored. External entries cannot reach Judge0.
- `pnpm catalog:sync` is idempotent and can refresh Codeforces from the public API; it reimports the checked-in LeetCode metadata snapshot.
- Practice listing supports platform/topic/difficulty/search filters and SQL pagination (30 per page); source links open externally. Typecheck passes; API responses, filtering, pagination, data counts, and the external-submit rejection path were exercised.
- Verification after refresh: persisted counts are 11,565 Codeforces and 3,511 LeetCode rows; no duplicate `(platform, externalId)` groups were found; all 15,076 external rows remain link-only with empty test cases and no authored judge specifications.
- Remaining coverage caveat: the LeetCode snapshot contains 3,511 rows and may omit problems added after its capture. Google/Microsoft OAuth end-to-end testing also remains unverified pending account authentication in the broker flow.
