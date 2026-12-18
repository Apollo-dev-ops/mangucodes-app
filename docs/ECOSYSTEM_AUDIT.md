# ManguCodes 2.0 Ecosystem Audit

Last updated: 2026-12-17. This document records what the codebase contains now, what the ManguCodes 2.0 directive asks for, and what is still missing. Nothing here is marked complete unless the code and a test exist.

## Deployment

Live at `https://mangucodes-backend-production.up.railway.app`. The Express server serves the API and the exported Expo web build (`web-build/`). The Dockerfile copies `web-build` into the runtime image. The Railway service sets the server secrets, including `GITHUB_WEBHOOK_SECRET`. GitHub webhook URL: `https://mangucodes-backend-production.up.railway.app/api/github/webhook`.

## 0. This change: Learning Studio, files, Discord, Developer Hub

| Area | What exists now | Test |
| --- | --- | --- |
| Courses | `courses`, `course_paths`, `course_enrollments`. Create, edit, attach or remove learning paths, publish guard, enrol and leave. Screens `/courses`, `/course/[slug]`, `/course-builder`. | `tests/learning-studio.test.ts` |
| Video lessons | `lessons.videoUrl`, `videoProvider`, `videoSeconds`. `learn.setVideo` is mentor or admin only. The lesson screen embeds a direct file with `expo-video` and opens YouTube or Vimeo in a new tab. | type check plus route bundle |
| Flashcards | `flashcard_decks`, `flashcards`, `flashcard_reviews` (one row per member and card). Public or private decks, publish guard, flip and grade Again, Good or Easy. Screens `/study`, `/study/[id]`. | `tests/learning-studio.test.ts` |
| Kahoot discovery | `kahoot_quizzes`, `kahoot_sessions`, `kahoot_registrations`. Add a quiz, schedule a session, PIN note, capacity rule, join and leave. Screen `/kahoot`. Discovery only: no Kahoot API is called. | `tests/learning-studio.test.ts` |
| File attachments | `attachments` metadata plus a 20 MB limit, a MIME allow list, a SHA-256 hash and a quarantine state. Uploads stay `quarantined` until an admin approves them. Only approved files get a signed URL. Admin queue on `/connected-services`. | `tests/learning-studio.test.ts` (rules and access), upload not run |
| GitHub webhooks | `POST /api/github/webhook` verifies `X-Hub-Signature-256` against `GITHUB_WEBHOOK_SECRET`, logs each delivery in `github_webhook_deliveries`, and fills `github_pull_requests` and `github_issues`. A new open pull request or issue also sends a `kanban` notice to the project owner. | `tests/learning-studio.test.ts` (automation), live endpoint returns 401 for a bad signature |
| Kanban | `kanban_cards` with five columns. A new issue becomes a Backlog card, an open pull request becomes a Review card, a merge or a close moves it to Done. Screen `/project/[slug]/kanban` and `/developer`. | `tests/learning-studio.test.ts` |
| Discord | `discord_connections`, `discord_oauth_states`, `discord_bridges`, `discord_relay_queue`. OAuth callback `/api/discord/oauth/callback`, link and unlink, admin channel bridges, and a relay row for every new message in a bridged channel. `processDiscordRelayQueue` sends pending rows with `DISCORD_BOT_TOKEN`. | `tests/learning-studio.test.ts` (status and guard); sender not run without `DISCORD_BOT_TOKEN` |
| Connected Services | `/connected-services` lists GitHub, Discord, storage, AI, voice and judge with configured, connected, account and missing key names. Admin tools for the file quarantine and Discord bridges. | `tests/learning-studio.test.ts` |
| Social gaps | Activity privacy flags `feedPosts`, `feedProjects`, `feedLessons` filter `social.feed` and have switches in Settings. Follow suggestions row on the Commons tab. Block and unblock on the member screen. Search returns courses, decks, Kahoot quizzes and Commons threads. `social.feed` includes contest registrations. | `tests/social.test.ts` still passes |
| Editorial workflow | Courses have draft, review and published states. `courses.submitForReview` tells mentors and admins; `courses.approve` (mentor or admin) publishes and tells the instructor. `/course-builder` shows Submit for review and Approve buttons. | `tests/learning-studio.test.ts` |

### Setup for the new services

- Discord: `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_OAUTH_CALLBACK_URL` (exact `https://<host>/api/discord/oauth/callback`), `DISCORD_TOKEN_ENCRYPTION_KEY` (32 random bytes in base64, for example `openssl rand -base64 32`), and optionally `DISCORD_OAUTH_RETURN_URL`. Add `identify` as the OAuth scope. The bot that reads `discord_relay_queue` is not built.
- GitHub webhooks: set `GITHUB_WEBHOOK_SECRET`, then add a webhook in the GitHub App with URL `/api/github/webhook`, the same secret, and the Pull request and Issues events. The App needs read permission for pull requests and issues to receive them.
- Attachments: `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY`. No virus scanner is connected, so every upload waits for an admin.

## 1. Existing systems audited

| Area | Code | Data |
| --- | --- | --- |
| Accounts | Firebase sign-in, `server/_core/firebaseAuth.ts`, `authSessions` | `users`, `authSessions` |
| Profiles | `profile` router, settings screen, member screen | `profiles` |
| GitHub | `server/_core/github.ts` GitHub App connect, install (personal and organisation), repository picker, encrypted tokens, private repo redaction | `githubConnections`, `githubOAuthStates`, project `github*` columns |
| Projects | `projects` router, create/detail screens, GitHub repository linking and visibility rules | `projects` |
| Learning | `learn` router, paths, lessons, progress | `learningPaths`, `lessons`, `enrollments`, `lessonProgress` |
| Practice | `practice` router, Judge0 judge, AI coach | `problems`, `practiceSubmissions` |
| Contests and events | `contests` router, `events` router | `contests`, `contestRegistrations`, `contestStandings`, `clubEvents`, `eventRegistrations` |
| Community | `community` router, posts, comments, votes, leaderboard | `posts`, `comments`, `postVotes`, `communities`, `communityMemberships` |
| Commons chat | `commons` router: channels, conversations, messages, reactions, threads, polls, moderation, blocks | `commons*` tables |
| Notifications | `server/notifications.ts` central service with preferences and quiet hours | `notifications`, `commons_notification_prefs` |
| Search | `search.query` across lessons, problems, projects, posts, members | reads existing tables |
| Bots and AI | `bots.ts`, `aiSecurity.ts`, `embeddings.ts`, `evaluation.ts` | `bots*`, AI tables |
| Library and legal | `library` router, `legal` router, support | `resources`, `resourceAssets`, `libraryShelf`, `legalDocuments`, `legalAcceptances`, `supportTickets` |

## 2. Existing systems reused

- Auth, profiles and settings screens are used for all new social features. No second account system was added.
- The Commons `commons_user_blocks` table is reused for the social block rule.
- `notifyUser` is reused for follow notices. No second notification path was added.
- GitHub App infrastructure is reused for repository access. Tokens stay encrypted on the server.

## 3. New in this change: social follows

| Item | Detail |
| --- | --- |
| Schema | `social_follows` (`followerId`, `followingId`, `status` accepted or pending, unique pair index). `profiles.isPrivate` boolean. `notifications.kind` accepts `follow`. |
| Migration | Applied with `drizzle-kit push`. |
| API | `social.follow`, `social.unfollow`, `social.respond`, `social.removeFollower`, `social.requests`, `social.followers`, `social.following`, `social.feed`, `social.suggestions`. |
| Rules | No self-follow. No duplicate row. Blocked members cannot follow. A private profile turns a follow into a pending request. Private work shows only to accepted followers. |
| Notifications | Follow and follow-request notices go through `notifyUser`. A member never gets a notice about their own action. |
| UI | Member screen: follower and following counts, Follow and Following button, pending state, private profile notice. New screen `/followers` with Requests, Followers and Following tabs. Settings: "Private profile" switch. |
| Tests | `tests/social.test.ts`, real database, 6 tests: public follow and duplicate, self follow, private request and acceptance, feed scope, block rule, remove follower. |

## 4. Directive status by phase

Classification: implemented and tested, implemented but awaiting configuration, partially implemented, not implemented.

| Phase | Status | Notes |
| --- | --- | --- |
| 1. GitHub integration and Developer Hub | Partially implemented | GitHub App connect, install, repo discovery, repo linking, private repo redaction, disconnect, signed webhooks, pull request and issue views, delivery log and Kanban exist. Missing: commit and branch views, organisation membership requests and teams. |
| 2. Learning Studio | Partially implemented | Video lessons, flashcards, the course builder and the editorial workflow (submit for review, approve, notices) exist. Missing: instructor dashboard and course-level analytics. |
| 3. Kahoot discovery | Partially implemented | Quiz catalogue, sessions, PIN note, capacity, join and leave exist. No Kahoot API call, because there is no API key or approved API. |
| 4. Social network | Partially implemented | Follow, requests, private profiles, block and unblock, activity privacy flags, suggestions UI, feed on home, follower screen and tests exist. Contest registrations are in the feed. Missing: achievement events in the feed (no achievement event table). |
| 5. Commons media and files | Partially implemented | Attachment upload with a 20 MB limit, MIME allow list, hash and quarantine, admin approval and signed download exist. Missing: stickers, GIF provider, virus scanner and the chat composer upload control. |
| 6. Discord integration | Partially implemented | OAuth link and unlink, admin channel bridges, a relay queue and the outbound sender worker exist. Needs `DISCORD_BOT_TOKEN`. Missing: the inbound Discord to Commons direction. |
| 7. Connected Services page | Implemented | `/connected-services` shows configured, connected, account and missing keys for six services, with admin tools. |
| 8. Unified notifications and search | Partially implemented | Search covers lessons, problems, projects, posts, members, courses, flashcard decks, Kahoot quizzes and Commons threads. Notifications are wired for follow, course review, course approval and webhook Kanban cards. Missing: achievement notices and per-category preference switches. |
| 9. Database architecture | Partially implemented | New social tables use indexes and a unique constraint. Most new directive entities do not exist yet. Row level security is not enabled; the server owns all access. |
| 10. Design and UX | Partially implemented | New screens reuse `components/kit.tsx`, design colours and existing patterns. No dedicated Developer Hub, Learning Studio or Connected Services design. |
| 11. Security and privacy | Partially implemented | Follow respects blocks and private profiles. GitHub uses encrypted tokens, OAuth state and PKCE. Missing: OAuth state for Discord, upload scanning, row level security, audit log for social actions. |
| 12. Testing and verification | Partially implemented | Real database tests for social and AI. `tsc` passes. No end-to-end tests, no Android device test run, external services untested. |
| 13. Implementation order | Partially implemented | Audit done. Social slice built after it. |
| 14. Delivery report | This document plus the final chat report. | |

## 5. Unresolved problems

- No virus scanner is connected. Every attachment waits in quarantine until an admin approves it.
- The Discord sender worker needs `DISCORD_BOT_TOKEN`; without it the worker does nothing. The inbound Discord to Commons direction is not built.
- Storage keys (`BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY`) are not set, so attachments cannot upload.
- Kahoot has no API integration. The page stores links and schedules only.
- The chat composer has no upload control yet, and no stickers or GIF provider.
- GitHub organisation membership requests and teams are not built.
- Achievements are derived, not stored, so they do not appear in the feed.
- The new screens were bundled and type checked and the deployed routes return 200, but they were not viewed in a browser or on an Android device.

## 6. Missing credentials

- GitHub App: `GITHUB_APP_CLIENT_ID`, `GITHUB_APP_CLIENT_SECRET`, `GITHUB_APP_SLUG`, `GITHUB_OAUTH_CALLBACK_URL`, `GITHUB_TOKEN_ENCRYPTION_KEY`.
- GitHub webhooks: `GITHUB_WEBHOOK_SECRET`.
- Discord: `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_OAUTH_CALLBACK_URL`, `DISCORD_TOKEN_ENCRYPTION_KEY`.
- Attachments: `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY`.
- GIF provider, when chosen: API key.
- YouTube requires no key for the link flow.

## 7. Recommended next steps

1. Add activity privacy flags and render them in the feed query.
2. Add the feed to the home dashboard and a suggestions row.
3. Build the GitHub webhook receiver and pull request and issue views.
4. Build Learning Studio in this order: flashcards, then lessons with video, then the course builder.
5. Add attachment storage with validation, size limit and quarantine before any chat media work.
6. Add Discord OAuth and the bot only after the attachment service is safe.
