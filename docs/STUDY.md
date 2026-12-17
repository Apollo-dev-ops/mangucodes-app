# ManguCodes — Comprehensive App Study

**Source reviewed:** `bf29c4133fabeafd3240485398255f82_mangucodes-source.zip` (Base44 project, ~20,500 lines across `src/` and `base44/`)
**Date:** 3 December 2026
**Purpose:** Establish what exists, what works, what is missing, and what "launch ready" means before building the mobile app.

---

## 1. Executive summary

ManguCodes is the coding club of Mang'u High School, Kenya. The source is a **full-stack Base44 web application**: a public editorial marketing site, a member workspace (learn / practice / compete / projects / events), and a rich community hub (feed, posts, comments, votes, messaging, voice rooms, moderation, leaderboards). It is not a starter shell — it contains real product logic, a 35-entity data model, server-side functions, and a deliberate brand system.

The app is **feature-rich but not launch-complete**. The repository ships code, not content or configuration: there is no seed data, no environment file, no tests, and no release pipeline. Several cross-cutting flows (profile bootstrap, authorisation checks, judging reliability, event capacity) have gaps that would show up on day one with real students. The public "Download" page even advertises iOS/Android releases that do not exist yet.

The mobile app in this project is the launch vehicle: it takes the strongest parts of the web product — the club identity, structured learning, practice with feedback, contests, projects, events, and community — and delivers them as a focused, offline-tolerant, one-handed native experience with its own seeded content and backend.

---

## 2. Product and brand

| Dimension | Finding |
| --- | --- |
| Product | Student technology club platform: learn, practise, compete, build, belong. |
| Audience | Mang'u High School students (Form 1–4), club leadership, mentors. |
| Promise | "Build what hasn't been built yet." Students build the future rather than only study it. |
| Motto | *Jishinde ushinde* — conquer yourself so you can conquer. |
| Public identity | Editorial print aesthetic: ink `#0C0C0D`, warm paper `#ECE6D7`, electric lime `#C6F432`, cobalt `#2F44D8`; Fraunces serif display, Space Grotesk body, JetBrains Mono labels. Huge serif headlines, mono micro-labels, asterisk `✶` motif, particle field, custom cursor, grain. |
| "Lab" sub-identity | Dark cyber terminal: near-black `#030712`, cyan `#00F0FF`, monospace status lines (`[ STATUS: INITIALIZING INNOVATION ]`), bracketed labels, scanline/preloader. |
| Product (app) identity | Calm white/slate workspace with blue `#4563EB`, Inter UI, rounded cards, pill badges — efficient but visually generic. |
| Community identity | `hub-*` tokens: near-white background, blue `#4563EB`, green `#15966A`, amber `#F5B942`, Inter. Denser, social layout with left nav and right rail. |
| Voice | Direct, confident, a little rebellious; technical without jargon. Examples: "Ideas are cheap. We make them real." / "Read the constraints twice. Solve once." |

**Observation:** the brand has three visual dialects (editorial paper, cyber lab, product UI) that do not fully cohere. The mobile app should pick **one ownable dialect** — editorial ink-and-paper with lime/cobalt accents and mono instrumentation — and carry it consistently. This preserves the strongest equity (the public site) while remaining readable for long-form lessons.

---

## 3. Technical architecture

### 3.1 Frontend
- **Stack:** React 18, Vite, React Router 6, Tailwind 3, shadcn/Radix UI primitives, TanStack Query, Framer Motion, Recharts, Three.js/React Three Fiber, Lenis smooth scroll.
- **Entry:** `src/main.jsx` → `src/App.jsx`. All product routes are lazy-loaded; public routes (`/`) load the editorial experience.
- **Auth gate:** `AuthProvider` + `ProtectedRoute`; unauthenticated users are redirected to `/login`; users without a `MemberProfile` are forced through `Onboarding` inside `AppLayout`.
- **Layouts:**
  - `AppLayout` — desktop sidebar, sticky topbar with search and notification badge, mobile drawer and 5-item bottom nav.
  - `CommunityLayout` — three-column social layout (left nav / feed / right rail), mobile bottom nav, suspension banner.
  - `SiteLayout` (lab pages) and `PageLayout` (editorial pages) for public content.
- **State:** server state via Base44 SDK calls inside `useEffect`; no global store. `AuthContext` holds user/session.

### 3.2 Backend (Base44)
- **35 entities** with JSON-schema definitions and row-level security in `base44/entities/*.jsonc`.
- **3 serverless functions:**
  - `judgeCode` — proxies submissions to the public Judge0 CE API (`ce.judge0.com`), parses hidden tests, returns per-test results. Supports 13 languages. No caching, rate limiting or queue.
  - `leaderboardStats` — aggregates lessons, submissions, posts, comments, accepted answers, room attendance and contest standings into overall and per-track points, with week/month/all-time periods.
  - `roomCalendarFeed` — generates an ICS calendar feed for voice-room sessions.
- **Shared scoring:** `base44/shared/scoring.js` — point values and six skill tracks (Game Dev, Web, AI, Systems, Algorithms, Community).
- **Voice room actor:** `base44/actors/VoiceRoom/entry.ts` — real-time room actor (attendance, signalling).
- **Auth:** Base44 auth (Google/email, MFA flows present in `components/Mfa*`, `pages/Mfa.jsx`), roles `user` / `admin`, suspension fields on user.

### 3.3 Data model (35 entities)

| Domain | Entities |
| --- | --- |
| Identity | `User`, `MemberProfile` (username, display name, bio, skill level, interests, avatar, daily goal, staff role) |
| Learning | `LearningPath`, `Lesson`, `Enrollment`, `LessonProgress` |
| Practice | `Problem`, `PracticeSubmission` |
| Competition | `Contest`, `ContestRegistration`, `ContestStanding` |
| Building | `Project` |
| Events | `ClubEvent`, `EventRegistration`, `RoomAttendance` |
| Community core | `ForumCommunity`, `ForumMembership`, `ForumChannel`, `ForumPost`, `ForumComment`, `ForumCommentVote`, `ForumPostVote`, `ForumReaction`, `ForumPollVote`, `ForumBookmark`, `ForumFollow`, `ForumSticker`, `ForumReport` |
| Messaging | `ForumConversation`, `ForumMessage` |
| Resources & ops | `LibraryResource`, `Notification`, `SupportTicket`, `SiteRelease`, `ContactMessage`, `ClubApplication` |

Notable schema choices: posts support eight kinds (text, image, link, code, question, project, poll, announcement), code snippets carry sample input/expected output and a judge verdict; comments are threaded via `parent_id`; accepted answers are stored on the post; points are derived, never client-writable.

---

## 4. Route map and feature inventory

### Public site
`/` editorial home (hero, manifesto, lab, projects, people, timeline, experiments, playground, CTA), `/work/:num` case study, `/projects`, `/members`, `/hackathon-archive`, `/download` (release cards; currently "coming soon"), `/tech-stack`, `/resources`, `/faq`, `/contact`.
Auth: `/login`, `/register`, `/forgot-password`, `/reset-password`, `/mfa`.

### Member workspace (`/app`, protected)
| Route | Feature | Maturity |
| --- | --- | --- |
| `/app` | Dashboard: greeting, 4 stat cards, daily quest with editable goal, streak, XP level, achievements, 14-day activity chart, continue learning, next contest, suggested problems, events, community posts | Strong |
| `/app/learn` | Path catalogue with All / My learning tabs, progress bars | Strong |
| `/app/learn/path/:slug` | Path detail, objectives, enrol, lesson list with completion | Strong |
| `/app/learn/path/:slug/:lessonSlug` | Markdown lesson reader, prev/next, mark complete/undo | Strong |
| `/app/practice` | Problem bank with search/difficulty/topic filters, submission history | Strong |
| `/app/practice/:slug` | Problem statement, examples, hint, code submission, auto-judge results | Strong |
| `/app/compete` | Contest cards, rules, registration, problem set, standings | Strong |
| `/app/projects` | Project grid, search/status filter | Strong |
| `/app/projects/new` | Create project with validation | Strong |
| `/app/projects/:slug` | Project detail, links, owner controls | Bug: owner controls show for every viewer |
| `/app/events` | Upcoming/past events, capacity, registration/cancel | Medium: capacity not enforced server-side |
| `/app/notifications` | List, open/mark read, mark all | Strong |
| `/app/support` | Ticket list and creation | Strong |
| `/app/search` | Cross-entity search | Strong |
| `/app/admin` + 5 admin pages | Applications, contests, messages, releases, submissions | Medium: role-gated but thin |

### Community (`/community`, protected)
Home feed with For You / Following / Latest / Trending / Questions / Projects tabs and four sorts; discover (posts, people, communities, problems, resources); community pages with channels, rules, join; post detail with threaded comments, votes, reactions, accepted answers, reports; composer with eight post kinds and code judging; saved posts; member profiles with follow, message, stats; DMs; moderation queue; voice rooms; leaderboard with tiers/tracks/periods; resource library.

---

## 5. Gamification

Two parallel systems exist:

1. **Workspace XP** (`app/engagement.js`): lesson 25, reviewed problem 60, project 100, post 10. Levels: Explorer 0, Builder 250, Craftsman 600, Engineer 1200, Architect 2000, Principal 3200. Streak = consecutive active days; daily quest = 1–3 activities. Eight achievements. Derived from records, never stored as counters.
2. **Community points** (`base44/shared/scoring.js`): lesson 25, solved problem 60, attempt 5, question 10, engaged question 15, answer 8, accepted answer 40, session 20, contest places 250/150/100, entry 30. Tiers: Newcomer → Legend. Six skill tracks inferred by keywords.

This is conceptually sound but confusing in UI: a member can be "Builder" in the workspace and "Apprentice" on the leaderboard. **Mobile decision:** one XP economy, one level ladder, one leaderboard; keep track filters as a later feature.

---

## 6. Design system

- **Editorial tokens:** ink, paper, paper2, lime, blue, muted-ink, line-ink; Fraunces (display), Space Grotesk (body), JetBrains Mono (labels); 0.5rem radius; grain overlay; reveal-on-scroll; magnetic buttons; custom cursor; marquee.
- **Lab tokens:** `#030712` background, `#00F0FF` cyan, `#10B981` green, `#F8FAFC` white, monospace UI, bracket corners, terminal boot sequence, WebGL liquid shader, particles.
- **Product tokens:** slate neutrals + blue 600; Inter; 12px radius; consistent `Card`, `Badge`, `StatCard`, `PageHead`, `EmptyState`, `DifficultyPill`, `Spinner` primitives in `app/shared.jsx`.
- **Community tokens:** hub colors, 16px radius cards, dense 12–13px type, 232px left nav, 300px right rail.

Strengths: consistent spacing, accessible contrast in product UI, strong typographic hierarchy in editorial pages, purposeful motion, reduced-motion support in editorial components.

Weaknesses: three identities; tiny 9–11px text in community/dashboard; custom cursor and heavy WebGL are desktop-only; no dark mode in product UI.

---

## 7. Content and data

- **Public content:** six flagship projects with full case-study fields and images, nine team members with roles/quotes, six lab categories, five timeline milestones, six experiments, tech stack, resources, FAQs, hackathon archive, social links.
- **Product content:** none in the repository. Learning paths, lessons, problems, contests, events, communities and posts live only in the Base44 production database. A fresh environment would render empty states everywhere.
- **Implication:** any launch-ready build must ship a real content set, not placeholders.

---

## 8. Engineering strengths

1. **Product depth** — the flows are complete and coherent; dashboard and community are genuinely useful, not demos.
2. **Derived gamification** — XP/streaks/achievements computed from immutable activity records; no manipulable counters.
3. **RLS everywhere** — entities define read/create/update/delete rules; admin-only content creation.
4. **Thoughtful UX** — empty states, loading spinners, optimistic goal updates, disabled states, clear validation messages, breadcrumbs, mobile bottom nav.
5. **Accessibility-minded editorial** — reduced motion, semantic headings, focus states via Radix.
6. **Real judge integration** — hidden tests, per-case feedback, language coverage, graceful fallback when no tests exist.
7. **Cohesive brand** — the club has a distinctive identity and voice, rare for a school project.

---

## 9. Gaps and launch risks

| # | Risk | Impact | Mobile response |
| --- | --- | --- | --- |
| 1 | No seed content in repo | Empty app on first run | Ship 4 paths / 24 lessons, 12 problems, 3 contests, 5 events, 6 projects, 4 communities, seeded members, posts and replies |
| 2 | No tests, lint/typecheck baseline unknown | Regressions | Typecheck + server integration tests + smoke script |
| 3 | Public Judge0 dependency, 30s timeout, no rate limit | Slow/failed submissions | Server judge with strict timeout, one retry, graceful "pending mentor review" fallback, per-user cooldown |
| 4 | Project owner controls leak to all viewers | Members can change others' projects | Server-side ownership check; UI only for owner |
| 5 | Submission links use `problem_id` where slug is expected | Broken links | Route by problem id consistently; server returns title |
| 6 | Event capacity checked only in UI | Overbooking | Transactional capacity check on registration |
| 7 | Duplicate username allowed | Impersonation/confusion | Unique index + friendly error |
| 8 | Two XP systems | Confusing progression | One economy on mobile |
| 9 | Profile creation race / duplicate profiles | Broken onboarding | Unique `userId` + idempotent upsert |
| 10 | Community surface is enormous (voice, DMs, moderation, polls, stickers) | Unfocused mobile v1 | Ship feed, post, comments, votes, leaderboard, profiles; defer DMs/voice/moderation |
| 11 | Tiny type and dense three-column layouts | Poor phone ergonomics | 16px base, single column, 44px targets, thumb-zone actions |
| 12 | No offline behaviour | Unusable on weak school networks | Cached queries, optimistic updates, clear retry states |
| 13 | "Download" page promises apps that don't exist | Credibility gap | This mobile app closes that gap |
| 14 | No privacy/consent copy for minors | Safeguarding risk | Minimal data collection, clear community rules, report path (moderation queue deferred but report form present) |
| 15 | No release notes / versioning | Ops blind spot | Versioned seed + `SiteRelease`-style changelog on Profile/About |

---

## 10. Mobile translation strategy

### 10.1 Product thesis
**"The lab in your pocket."** A focused companion for members: learn something, solve something, see what the club is building, and stay connected — in five taps or fewer, on a weak connection, with one hand.

### 10.2 Scope for launch (v1)
**In:**
- Branded welcome + Manus account login + onboarding (name, username, level, interests, avatar, daily goal).
- Home: streak/XP/daily quest, continue learning, suggested practice, next contest/event, community pulse.
- Learn: 4 paths, 24 lessons, progress, mark complete, XP.
- Practice: 12 problems, filters, code submission, server judge, submission history.
- Compete: contests, registration, problem sets, standings.
- Projects: browse, detail, create, owner controls, collaboration flag.
- Events: upcoming/past, registration with capacity.
- Community: feed with tabs, post detail, threaded replies, votes, create post, leaderboard, member profiles.
- Notifications, global search, support tickets, profile/settings, sign out.

**Out (deliberately):** voice rooms, DMs, polls, stickers, moderation console, admin CMS, MFA, public marketing site. These remain web-first and are noted as future work.

### 10.3 Architecture
- **Client:** Expo Router / React Native / TypeScript / NativeWind; tRPC + React Query; SecureStore session; haptics; custom fonts.
- **Server:** Express + tRPC, Drizzle ORM on managed MySQL; routers per domain; server-side authorisation on every mutation.
- **Judge:** server-side Judge0 proxy with 20s timeout, one retry, per-user 30s cooldown; records submission even when judging is unavailable.
- **Seed:** idempotent, versioned seed run at startup; seeded club members provide a living community and leaderboard.
- **Design:** editorial ink/paper/lime/cobalt; Fraunces + Space Grotesk + JetBrains Mono; mono section indices; bracket/asterisk motifs; native motion only.

### 10.4 Launch definition
1. A new member can sign in, onboard, and immediately see a populated dashboard.
2. Every tab has real content and a working primary action.
3. All mutations are authorised and validated server-side.
4. Progress, XP and streaks update consistently across Home, Learn, Practice, Community and Profile.
5. The app survives a failed judge call and a lost network without data loss.
6. The visual identity is unmistakably ManguCodes, not a generic dashboard.
7. Typecheck passes; integration smoke tests cover the critical paths.

---

## 11. Recommended post-launch roadmap

1. Push notifications for replies, event reminders and contest starts.
2. Offline lesson downloads and background sync.
3. Voice rooms and DMs (native audio/permissions work).
4. Mentor review queue and moderation tools.
5. Skill tracks and contest team formation.
6. Hausa/Swahili localisation of lesson content.
7. School-wide leaderboard seasons and certificates.
8. Admin content authoring from mobile (or keep web CMS).
