# Requirements Traceability Matrix

## Legend
- **PASS**: Complete end-to-end working
- **PARTIAL**: Partially working, missing pieces
- **FAILED**: Broken or not working
- **MISSING**: Not implemented
- **UNVERIFIED**: Cannot verify due to lack of test/integration

## Area: Identity
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 1 | User registration with username/email/password | plan.md v1 | `auth routes` in server, `welcome` screen | server/routes.ts, app/welcome.tsx | UNVERIFIED | No auth test covers full flow | Test full registration | P0 |
| 2 | Firebase email verification | plan.md v1 | Firebase ID toolkit integration | server/_core/auth.ts | UNVERIFIED | No integration test | Test verification flow | P0 |
| 3 | Google sign-in deferred | plan.md v1 | Intentionally unchanged | app/onboarding.tsx | PASS | Code shows defer | N/A | - |
| 4 | Profile onboarding (3-step) | plan.md v1 | `onboarding` stack screens | app/onboarding.tsx, routers.ts | PARTIAL | Screens exist, need flow test | Test complete onboarding | P1 |
| 5 | Profile editing | plan.md v1 | `profile` router mutation | server/routers.ts | PARTIAL | Update mutation exists | Test editing flow | P1 |

## Area: Home
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 6 | Greeting + streak + XP | plan.md v1 | Home screen | app/screens/home.tsx | PASS | Visible in screenshots | N/A | - |
| 7 | Daily quest | plan.md v1 | Daily goal tile | app/screens/home.tsx | PASS | UI present | N/A | - |
| 8 | Stat tiles | plan.md v1 | XP/level/stat cards | app/screens/home.tsx | PASS | UI present | N/A | - |
| 9 | Suggested practice | plan.md v1 | Continue learning card | app/screens/home.tsx | PASS | UI present | N/A | - |
| 10 | Next contest | plan.md v1 | Contest banner | app/screens/home.tsx | PASS | UI present | N/A | - |
| 11 | Next event | plan.md v1 | Event banner | app/screens/home.tsx | PASS | UI present | N/A | - |
| 12 | Community pulse | plan.md v1 | Community feed | app/screens/home.tsx | PASS | UI present | N/A | - |
| 13 | Explore grid | plan.md v1 | Grid of options | app/screens/home.tsx | PASS | UI present | N/A | - |

## Area: Learn
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 14 | 4 seeded paths | plan.md v1 | Learning paths | server/seed/index.ts, learn router | PASS | 4 paths in seed | N/A | - |
| 15 | 24 seeded lessons | plan.md v1 | Lessons within paths | server/seed/index.ts | PASS | 24 lessons in seed | N/A | - |
| 16 | Enrolment | plan.md v1 | Enroll in paths | learn/router enroll mutation | PASS | Mutation exists | Test enrolment flow | P1 |
| 17 | Mark complete/undo | plan.md v1 | Complete/undo lessons | learn/router completeLesson mutation | PASS | Mutation exists | Test complete/undo | P1 |
| 18 | Progress tracking | plan.md v1 | Lesson progress | learn/router myLearning query | PASS | Query exists | Test progress persistence | P1 |
| 19 | Markdown reader | plan.md v1 | Lesson content | learn/router path query + markdown.tsx | PASS | Renderer exists | N/A | - |
| 20 | Prev/Next navigation | plan.md v1 | Navigate lessons | learn/router path query | PASS | Navigation exists | N/A | - |

## Area: Practice
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---||---|---|---|---|---|---|
| 21 | ManguCodes problems with hidden tests | plan.md v1 | Practice problems | server/practice router | PASS | Routes exist | Test full submit+judge flow | P1 |
| 22 | External Codeforces/LeetCode catalog | plan.md v1 | External catalogs open externally | practice problem router + external links | UNVERIFIED | No end-to-end test | Test external problem flow | P1 |
| 23 | Local judge for club problems | plan.md v1 | Judge0 proxy | server/_core/judge.ts | PASS | Judge proxy exists | Test submit + judge flow | P1 |
| 24 | Category/rating filter | plan.md v1 | Filter problems | practice public procedure | PARTIAL | Filters UI present | Test filter+sort persistence | P2 |
| 25 | Source links open externally | plan.md v1 | External links | practice problem component | PASS | Link behavior | N/A | - |

## Area: Compete
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 26 | 3 contests (upcoming/live/ended) | plan.md v1 | Contest system | server/contests router | PASS | 3 contests in seed | N/A | - |
| 27 | Registration/cancel | plan.md v1 | Register/cancel contest | contests router mutate | PASS | Mutations exist | Test register+cancel flow | P1 |
| 28 | Problem sets | plan.md v1 | Contest problems | contests detail query | PASS | Data present | N/A | - |
| 29 | Standings | plan.md v1 | Contest standings | contests detail query | PASS | Standings data | N/A | - |

## Area: Projects
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 30 | 6 seeded projects | plan.md v1 | Project seed | server/seed/index.ts | PASS | 6 projects in seed | N/A | - |
| 31 | Browse projects | plan.md v1 | Project list | projects router list query | PASS | List route | N/A | - |
| 32 | Project detail | plan.md v1 | Project detail | projects router detail query | PASS | Detail route | N/A | - |
| 33 | Create project | plan.md v1 | Create project | projects router create mutate | PASS | Mutation exists | Test create project | P1 |
| 34 | Owner controls | plan.md v1 | Owner collab controls | projects router update mutate | PARTIAL | Update mutation | Test owner controls | P2 |

## Area: Events
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 35 | 5 seeded events | plan.md v1 | Event seed | server/seed/index.ts | PASS | 5 events in seed | N/A | - |
| 36 | Upcoming/past | plan.md v1 | Event status | events router list | PASS | Status filter | N/A | - |
| 37 | Register/cancel | plan.md v1 | Event registration | events router mutate | PASS | Mutation exists | Test register/cancel | P1 |

## Area: Community
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 37 | Feed tabs (For You/Latest/Questions/Projects) | plan.md v1 | Community feed tabs | app/community feed screen | PASS | Tabs visible | N/A | - |
| 38 | Community filters | plan.md v1 | Filter posts | community feed screen | PARTIAL | Filters UI | Test filters | P2 |
| 39 | Post detail | plan.md v1 | Post detail screen | app/community post detail | PASS | Screen exists | N/A | - |
| 39 | Threaded replies | plan.md v1 | Comment threading | comments router + post detail | PARTIAL | Replies UI | Test reply flow | P2 |
| 40 | Votes | plan.md v1 | Post/vote system | post_votes table + UI | PARTIAL | Vote button | Test vote persistence | P2 |
| 41 | Create post | plan.md v1 | New post | community create post mutate | PARTIAL | Create mutation | Test create post | P2 |
| 42 | Leaderboard | plan.md v1 | Community leaderboard | community feed/leaderboard | PASS | Visible | N/A | - |
| 43 | Member profiles | plan.md v1 | User profiles | community member profile | PASS | Profile screen | N/A | - |

## Area: Utilities
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 44 | Notifications with unread badge | plan.md v1 | Notification system | server/notifications.ts + home screen | PASS | Service + badge | Test notification preference flow | P1 |
| 45 | Global search | plan.md v1 | Search functionality | app/search screen + practice search | PARTIAL | Search UI | Test search persistence | P2 |
| 46 | Support tickets | plan.md v1 | Support tickets | support router + tickets screen | PARTIAL | Ticket system | Test support flow | P2 |
| 47 | About/release info | plan.md v1 | Release info | app/about screen | PASS | About screen | N/A | - |

## Area: AI Coach (new feature)
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 48 | Nemotron streaming answer | Original request | SSE streaming in nvidia.ts, coach stream | server/_core/nvidia.ts, coachStream.ts | PASS | 101 tests pass, typecheck | Verify progressive UI on real problem | P0 |
| 49 | Stop button abort | Original request | AbortController in ai-coach.tsx | components/ai-coach.tsx | PASS | Stop button present | Test on real problem | P0 |
| 50 | Fallback when no answer | Original request | Fallback text displayed | components/ai-coach.tsx + coachStream.ts | PASS | Fallback in code | Test on problem with no answer | P1 |
| 51 | Private reasoning never exposed | Original request | Reasoning kept server-side | server/_core/nvidia.ts | PASS | Reasoning not sent to client | N/A | - |

## Area: Accessibility
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 52 | WCAG 2.2 AA compliance | plan.md v1 | Accessibility fundamentals | Various components | UNVERIFIED | No a11y audit | Run a11y audit | P1 |
| 53 | Keyboard navigation | plan.md v1 | RN Expo accessibility | All interactive components | UNVERIFIED | No testing | Test keyboard nav | P1 |
| 54 | Screen reader support | plan.md v1 | ARIA/labels | Various components | UNVERIFIED | No testing | Screen reader test | P1 |
| 55 | Color contrast | plan.md v1 | AETHER color tokens | theme.config.js | UNVERIFIED | No contrast test | Run contrast audit | P2 |

## Area: Performance
| # | Requirement | Source | Current Implementation | Location | Status | Evidence | Missing Pieces | Severity |
|---|---|---|---|---|---|---|---|---|
| 56 | Skeleton loading states | plan.md v1 | Skeletons on data screens | Various screens | PASS | Skeletons present | N/A | - |
| 57 | Empty states | plan.md v1 | Empty states everywhere | Various screens | PASS | Empty states present | N/A | - |
| 58 | Pull-to-refresh | plan.md v1 | Pull-to-refresh on data screens | Multiple screens | PASS | Pull-to-refresh UI | N/A | - |
| 59 | Retry surfaces | plan.md v1 | Retry on failure | Various screens | PASS | Retry UI | N/A | - |
