/**
 * One XP economy for the mobile app.
 * XP is always derived from activity records — never stored as a writable counter.
 */
export const XP_RULES = {
  lesson: 25,
  problem: 60,
  project: 100,
  post: 10,
  answer: 8,
  acceptedAnswer: 40,
} as const;

export const LEVELS = [
  { name: "Explorer", min: 0 },
  { name: "Builder", min: 250 },
  { name: "Craftsman", min: 600 },
  { name: "Engineer", min: 1200 },
  { name: "Architect", min: 2000 },
  { name: "Principal", min: 3200 },
] as const;

export type Level = {
  n: number;
  name: string;
  min: number;
  nextMin: number | null;
  progress: number;
};

export function levelFor(xp: number): Level {
  let index = 0;
  LEVELS.forEach((level, i) => {
    if (xp >= level.min) index = i;
  });
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
  const progress = next
    ? Math.min(100, Math.round(((xp - current.min) / (next.min - current.min)) * 100))
    : 100;
  return {
    n: index + 1,
    name: current.name,
    min: current.min,
    nextMin: next ? next.min : null,
    progress,
  };
}

/** Local calendar key YYYY-MM-DD (not UTC) so school-day streaks feel right. */
export function dayKey(date: Date | string | number): string {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function daysAgoKey(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return dayKey(d);
}

/** Consecutive active days ending today, or yesterday so today's quest is not lost. */
export function streakFrom(dates: Array<Date | string | null | undefined>): number {
  const set = new Set(dates.filter(Boolean).map((d) => dayKey(d as Date | string)));
  const has = (offset: number) => set.has(daysAgoKey(offset));
  if (!has(0) && !has(1)) return 0;
  let anchor = has(0) ? 0 : 1;
  let streak = 0;
  while (has(anchor)) {
    streak += 1;
    anchor += 1;
  }
  return streak;
}

export type Achievement = {
  key: string;
  title: string;
  desc: string;
  icon: string;
  earned: boolean;
};

export type EngagementInput = {
  lessons: Array<{ createdAt: Date | string }>;
  submissions: Array<{ status: string; createdAt: Date | string }>;
  projects: Array<{ createdAt: Date | string }>;
  posts: Array<{ createdAt: Date | string }>;
  answers?: Array<{ createdAt: Date | string }>;
  acceptedAnswers?: number;
  dailyGoal?: number;
};

export function computeEngagement(input: EngagementInput) {
  const accepted = input.submissions.filter((s) => s.status === "reviewed");
  const xp =
    input.lessons.length * XP_RULES.lesson +
    accepted.length * XP_RULES.problem +
    input.projects.length * XP_RULES.project +
    input.posts.length * XP_RULES.post +
    (input.answers?.length ?? 0) * XP_RULES.answer +
    (input.acceptedAnswers ?? 0) * XP_RULES.acceptedAnswer;

  const activityDates = [
    ...input.lessons.map((l) => l.createdAt),
    ...input.submissions.map((s) => s.createdAt),
    ...input.projects.map((p) => p.createdAt),
  ];
  const streak = streakFrom(activityDates);
  const today = dayKey(new Date());
  const todayCount =
    input.lessons.filter((l) => dayKey(l.createdAt) === today).length +
    accepted.filter((s) => dayKey(s.createdAt) === today).length;
  const goal = input.dailyGoal ?? 1;

  const achievements: Achievement[] = [
    {
      key: "first_lesson",
      title: "First Steps",
      desc: "Complete your first lesson",
      icon: "book",
      earned: input.lessons.length >= 1,
    },
    {
      key: "scholar",
      title: "Scholar",
      desc: "Complete 10 lessons",
      icon: "graduation",
      earned: input.lessons.length >= 10,
    },
    {
      key: "first_accepted",
      title: "First Accepted",
      desc: "Get a practice solution reviewed",
      icon: "check",
      earned: accepted.length >= 1,
    },
    {
      key: "problem_solver",
      title: "Problem Solver",
      desc: "Get 5 solutions reviewed",
      icon: "code",
      earned: accepted.length >= 5,
    },
    {
      key: "shipper",
      title: "Shipper",
      desc: "Publish your first project",
      icon: "rocket",
      earned: input.projects.length >= 1,
    },
    {
      key: "community_voice",
      title: "Community Voice",
      desc: "Start your first discussion",
      icon: "message",
      earned: input.posts.length >= 1,
    },
    {
      key: "consistent",
      title: "Consistent",
      desc: "Learn 3 days in a row",
      icon: "flame",
      earned: streak >= 3,
    },
    {
      key: "unstoppable",
      title: "Unstoppable",
      desc: "Learn 7 days in a row",
      icon: "zap",
      earned: streak >= 7,
    },
  ];

  return {
    xp,
    level: levelFor(xp),
    streak,
    todayCount,
    goal,
    goalMet: todayCount >= goal,
    acceptedCount: accepted.length,
    achievements,
    earnedCount: achievements.filter((a) => a.earned).length,
  };
}

export type Engagement = ReturnType<typeof computeEngagement>;
