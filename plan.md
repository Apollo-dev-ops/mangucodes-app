# ManguCodes Mobile — Implementation Plan

## 1. Goal

Continue the existing ManguCodes Expo Router / React Native application as a launch-ready member product. This plan's active scope is a complete AETHER visual and UX redesign of the current app—not a new application or a superficial reskin—while preserving its routes, authentication, APIs, database behavior, scheduled-task/Cron authentication, and existing integrations.

**Product thesis:** *The lab in your pocket.* Learn something, solve something, see what the club is building, and stay connected — in five taps or fewer, one-handed, on a weak connection.

## 2. What ships in v1

| Area | Delivered |
| --- | --- |
| Identity | Branded username/email + password registration and login, Firebase-managed email verification and password recovery, Google sign-in through the existing Firebase flow, three-step profile onboarding, profile editing, and sign out; no Manus sign-in button |
| Home | Greeting, streak, XP/level, daily quest, continue learning, stat tiles, suggested practice, next contest, next event, community pulse, explore grid |
| Learn | 4 seeded paths, 24 seeded lessons, enrolment, markdown reader, prev/next, complete/undo, progress |
| Practice | ManguCodes problems with hidden tests, plus external Codeforces and LeetCode catalogs by category/rating; source links open externally, with local judge reserved for club problems |
| Compete | 3 contests (upcoming/live/ended), registration/cancel, problem sets, standings |
| Projects | 6 seeded projects, browse, detail, create, owner-only status/collab controls |
| Events | 5 seeded events, upcoming/past, capacity-safe registration/cancel |
| Community | Feed tabs (For You / Latest / Questions / Projects), community filters, post detail, threaded replies, votes, create post, leaderboard, member profiles, reports |
| Utilities | Notifications with unread badge, global search, support tickets, about/release info |

**Deferred:** voice rooms, DMs, polls, stickers, moderation console, admin CMS, MFA, public marketing site. They are documented as post-launch work in `docs/STUDY.md`.

## 3. Architecture

### 3.1 Client
- Expo Router / React Native / TypeScript / NativeWind (fixed Manus Mobile starter).
- tRPC + TanStack Query for server state; revocable opaque app sessions in SecureStore on native and in an app-owned HttpOnly cookie on Web. Email/password and Google OAuth authenticate through Firebase; Google OAuth uses Expo AuthSession and Firebase Identity Toolkit.
- Expo Router auth gate: unauthenticated → `/welcome`; authenticated without profile → `/onboarding`; otherwise `/(tabs)`.
- Five tabs: **Home, Learn, Practice, Community, Me**. Stack screens for lesson, path, problem, contest, projects, project detail/new, events, notifications, search, support, leaderboard, post detail/new, member profile, settings.
- Pull-to-refresh on data screens, optimistic vote/registration/progress updates, skeleton and empty states, retry surfaces.
- Haptics on primary actions and tab switches.

### 3.2 Server
- Express + tRPC v11 on port 3000; Drizzle ORM + existing Manus-managed MySQL (bounded pool, idle timeout below the server's idle close, retry-once reads). Express auth routes exchange Google ID tokens with Firebase Identity Toolkit over HTTPS; tRPC requests authenticate only through revocable app sessions stored in Manus MySQL.
- Routers: `profile`, `home`, `learn`, `practice`, `contests`, `projects`, `events`, `community`, `notifications`, `support`, `search`.
- Every mutation is `protectedProcedure`, validates input with Zod, checks ownership, and returns updated entities.
- Judge: server-side Judge0 proxy (`ce.judge0.com`), base64 payloads, 20s timeout, one retry, 20s per-user cooldown, graceful fallback to `pending_review` if the judge is unreachable.
- Event registration checks capacity inside a transaction; project updates verify `userId`; post edits/deletes verify ownership; comment notifications are generated server-side.
- Seed: idempotent, versioned (`seed_meta`), runs at startup; 9 club members, 4 paths, 24 lessons, 12 problems, 3 contests, standings, 5 events, 6 projects, 5 communities, 8 posts, 14 replies, votes, resources, and activity records that make the leaderboard alive.

### 3.3 Data model (Drizzle/Manus MySQL)
Keep the existing `users` table and use its unique external identity field for the Firebase UID; do not associate an account with an existing Manus user by email. Add `auth_sessions` with user ID, SHA-256 hash of a random opaque session token, creation/expiry timestamps, and revocation state. Retain existing `profiles`, `learning_paths`, `lessons`, `enrollments`, `lesson_progress`, `problems`, `practice_submissions`, `contests`, `contest_registrations`, `contest_standings`, `projects`, `club_events`, `event_registrations`, `communities`, `community_memberships`, `posts`, `comments`, `post_votes`, `notifications`, `support_tickets`, `resources`, `reports`, and `seed_meta` tables unchanged except when needed for onboarding state.

Unique constraints: profile `userId`, `username`; path `slug`; lesson `(pathId, slug)`; enrollment `(userId, pathId)`; progress `(userId, lessonId)`; contest/event registration `(userId, id)`; vote `(postId, userId)`.

### 3.4 Authentication and identity mapping
- Registration accepts a unique lowercase username, email address, and password. Firebase creates and stores credentials; Firebase's built-in email service sends verification and reset emails, so ManguCodes does not require a sending domain or Resend delivery for auth.
- The server uses Firebase's documented Identity Toolkit REST API for sign-up, password sign-in, verification email, reset request, and Google ID-token exchange; the Firebase-hosted action handler applies verification/reset codes. It checks Firebase identity/email verification before issuing a ManguCodes session. The Firebase Web API key is protected runtime configuration, never committed source. Public Google OAuth client IDs are platform runtime config, not secrets.
- Map Firebase UID to a `users` row and profile by unique username. Google users finish username/profile setup through onboarding. Never auto-link a Google or Firebase identity to an existing account by matching email. Existing Manus OAuth sessions are not accepted for application login; preserve only the dedicated scheduled-task/Cron authentication path.
- Login accepts username or email plus password. Resolve usernames server-side so email addresses are not disclosed by a public username lookup. Return generic credential and forgot-password responses, rate-limit auth routes, and never log passwords, tokens, or reset codes.
- Sessions are opaque random bearer tokens with a 30-day expiry; persist only token hashes, revoke on logout, and keep browser sessions in an app-owned HttpOnly/Secure cookie and native sessions in SecureStore. Reset/verification links are handled by Firebase's hosted action flow; the app offers a neutral “check your email” state.
- Native Google OAuth redirects require a development/production build and cannot be fully tested in Expo Go; web, Android and iOS OAuth client IDs and redirect settings must be configured. Retain the existing unused `SUPABASE_DATABASE_URL` secret unless the user explicitly asks for its removal. Supabase is not the app database or auth provider.

## 4. Design

- **Design Movement:** AETHER—a premium hybrid system that keeps coding work calm and precise while reserving glass, tactile depth and motion for moments that benefit from emphasis.
- **Core Principles:** 85% functional clarity and 15% expressive visual experience; semantic consistency across surfaces, typography and states; accessibility is part of every component contract.
- **Color Philosophy:** implement the supplied AETHER light/dark palettes: dark `#0B0E14`, `#111722`, `#151E2B`, `#1C2939`, `#243248`, `#29374A`, `#F1F4FA`, `#A2AEC1`, `#718097`, `#6675F5`, `#65D6AD`, `#F0B96D`, `#F17F89`, `#7DBBFF`; light `#F5F7FB`, `#EDF0F6`, `#FFFFFF`, `#F0F2F8`, `#E9EDF5`, `#DDE3ED`, `#192235`, `#56647A`, `#8490A3`, `#5366E8`, `#168B69`, `#B77932`, `#D34F5C`, `#327BCB`. Pillar accents remain small signals rather than full section backgrounds.
- **Layout Paradigm:** retain touch-first single-column flows on phones, paired sections on tablets, and the existing desktop rail where it improves scanning. Keep code, tables and long text opaque and readable; use glass only for floating navigation and contextual controls with solid fallbacks.
- **Interaction and Motion:** immediate, quiet and reversible. Every interactive target is at least 44px, selected states are explicit, and effects never carry meaning alone. Use existing native-compatible motion for press, selection, loading, progress and navigation; respect reduced motion.
- **Typography System:** Space Grotesk for display/headings, Inter for interface/body, and JetBrains Mono for code/technical metadata. Define display, page, section, body, label, caption and numeric variants centrally with safe fallbacks.
- **Spacing and Shape:** centralize the AETHER rhythm `4, 8, 13, 21, 34, 55, 89`; use restrained radii and one clear elevation level instead of excessive rounded cards or shadows.
- **Brand Essence:** retain Mang'u High School and ManguCodes identity while making the product feel precise, curious and capable. Existing app identifiers, routes and working brand assets remain unchanged.
- **Theme behavior:** preserve the existing System/Light/Dark preference, NativeWind variables and compatibility aliases while making `theme.config.js` the canonical semantic source. Do not add theme data to MySQL or alter auth/API contracts.
- **Responsive behavior:** mobile is 360–599px, tablet 600–1023px and desktop 1024px+. Validate 360, 390, 768, 1024 and 1440px without horizontal overflow.
- **Navigation compatibility:** retain the five existing route-backed tabs and deep links. Present them with AETHER labels (Home, Learn, Practise, Connect, Profile) where safe; keep Build, Compete, Reflect and Improve as accessible Explore actions within existing Home/route destinations before introducing a new top-level route.

## AETHER implementation phases

1. **Foundation:** semantic tokens, spacing/radius/motion constants, Space Grotesk loading, root status-bar correctness and compatibility aliases.
2. **Shared primitives:** typography, Screen, Card, Button, icon controls, Field, Chip, Segmented, state views and navigation receive typed accessibility/touch-target contracts.
3. **High-traffic migration:** Home, Learn, Practice, Connect and Profile adopt the shared system without changing route URLs or data contracts.
4. **Compatibility UX:** preserve existing five-tab navigation and deep links; expose ecosystem actions through an accessible Explore treatment rather than destructive route renames.
5. **Audit:** run typecheck, lint, unit/integration tests, build, accessibility review, responsive review and an independent issue register. Resolve Critical and High issues before release.

## 5. Project structure

```
app/
  _layout.tsx              root providers, fonts, theme and stack shell
  index.tsx                auth/profile route gate
  welcome.tsx              login, registration, guest and Google entry
  onboarding.tsx           3-step profile setup
  forgot-password.tsx      Firebase reset request
  (tabs)/
    _layout.tsx            five-tab navigation and tab actions
    index.tsx              Home
    learn.tsx              path catalogue
    practice.tsx           problem bank
    community.tsx          feed and filters
    me.tsx                 member profile
  learn/[path].tsx         path detail
  learn/[path]/[lesson].tsx lesson reader/progress
  problem/[slug].tsx       statement, solve and results
  submissions.tsx          submission history
  contests.tsx / contest/[slug].tsx / leaderboard.tsx
  projects.tsx / project/new.tsx / project/[slug].tsx
  events.tsx / event/[slug].tsx
  post/[id].tsx / post/new.tsx / member/[username].tsx
  notifications.tsx / search.tsx / support.tsx
  settings.tsx / about.tsx
components/
  kit.tsx                   shared typography, screen, button, card, field, state and layout primitives
  markdown.tsx / post-card.tsx
  screen-container.tsx / themed-view.tsx / haptic-tab.tsx
  ui/                       collapsible and platform icon primitives
constants/                  semantic theme and product/domain design tokens
hooks/                      auth, system color scheme and semantic color hooks
lib/                        theme provider, API/auth, tRPC, runtime and shared utilities
server/
  routers.ts                tRPC domain procedures
  _core/                    API, auth, Firebase, runtime and server infrastructure
  db.ts / seed/ / judge.ts   MySQL, idempotent content seed and Judge0 proxy
drizzle/                    MySQL schema, relations and versioned migrations
docs/                       app study, auth/configuration and project guides
```

## 6. Dependencies and constraints

- Keep existing Expo/React Native, NativeWind, React Native Reanimated, Expo fonts, AsyncStorage, and shared UI architecture; use the installed Space Grotesk, Inter and JetBrains Mono font packages. Keep font loading local through `expo-font` with the current font-error fallback; do not require network fonts at runtime.
- Do not add a blur or animation library for AETHER unless cross-platform verification proves the existing stack cannot implement the needed behavior. Use solid/translucent native-safe surfaces and current Reanimated capabilities first.
- Firebase Authentication email/password, Google sign-in, verification and reset flows remain unchanged; do not add Manus sign-in. Manus-managed MySQL remains the application database for both development and publication. Persist theme preference locally through existing AsyncStorage, not in the user schema or backend.
- Keep existing seeded members and member-generated MySQL data; seed remains idempotent and must not overwrite member edits. Firebase account mapping is UID-only; no email-based auto-linking.
- Judge0 is a public service: failures must never lose a submission.
- Native app builds are a user Dashboard action; this project delivers source, icon assets, config and a passing typecheck.

## 7. Delivery

1. Study documented in `docs/STUDY.md`.
2. Schema + seed + routers + judge implemented and typechecked.
3. UI screens implemented, wired, and populated.
4. Icon/splash/adaptive assets and project logo registered; redesign preserves the current app identity and does not alter bundle IDs.
5. Add only additive auth-session/onboarding schema changes to Manus MySQL; integrate Firebase email/password flows, require verification, support password reset, enforce session revocation and auth throttling, and confirm no provider login or email-based account linking remains; run `pnpm check`, focused auth tests and API health checks.
6. The AETHER visual system, persisted theme preference, accessible components, and all existing route families are redesigned responsively for mobile/tablet/desktop without backend/data/auth changes; run project checks and width verification, then checkpoint the intended files to `origin/main`.


## 8. GitHub integration — approved direction

The next implementation phase adds two distinct, server-authorized access paths while keeping GitHub separate from ManguCodes/Firebase sign-in:

- **Personal accounts and repositories:** users explicitly connect a GitHub identity from their ManguCodes account, then discover and select the repositories they choose to associate with ManguCodes. Store GitHub account identity and repository metadata in Manus-managed MySQL. Never expose access credentials or private repository metadata to another ManguCodes user unless the user has explicitly shared an association and the viewer is authorized for it.
- **Central organization:** integrate the `mang-u-codes` organization through a GitHub App installed by an organization owner/authorized administrator. Do not assume ManguCodes users are GitHub organization administrators. Use the App's least-privilege, read-only repository metadata access for browsing and project association; check organization membership and GitHub permissions server-side before returning private-repository metadata or enabling actions. Repository association does not grant GitHub access; collaboration remains subject to GitHub's own permissions.
- Use a dedicated GitHub OAuth authorization flow for account linking, cryptographically random one-use state and PKCE where supported, exact callback/redirect validation, short-lived flow records, token encryption at rest, and revocation/deletion on unlink. Do not connect accounts by email, use GitHub as the ManguCodes login provider, or put tokens in client bundles, URLs, logs, or project records.
- Keep existing project ownership and public project visibility rules intact. Persist the repository's provider, immutable GitHub repository ID, owner/name, URL, visibility, and selecting/associating ManguCodes user; re-check authorization for private repository metadata on every server request. Users may only bind repositories they can access. Project pages show public metadata/links to everyone; private metadata is limited to the owner and explicitly authorized collaborators.
- Keep binary resource uploads/ZIP extraction and the broader file-library implementation as separate later phases: GitHub repository association must not be treated as a file mirror or an attachment authorization shortcut.
- Server-only configuration is supplied through project secrets and documented in `docs/GITHUB_INTEGRATION.md`; missing GitHub credentials disable the integration with clear status rather than a mock or insecure fallback. Database changes are additive MySQL/Drizzle migrations; preserve existing MySQL data, Firebase sessions, and scheduled-task/Cron authentication.

Planned modules: server-side GitHub OAuth/App client and authorization helpers; additive account, OAuth-flow, installation/repository association schema; protected tRPC procedures; an account connection screen and project repository picker; focused unit/API authorization tests. Existing project UI/design is reused rather than rebuilt.
