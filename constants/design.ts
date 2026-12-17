/** ManguCodes visual aliases; runtime UI uses semantic theme tokens from theme.config.js. */
export const C = {
  ink: "#192235",
  inkSoft: "#56647A",
  paper: "#F5F7FB",
  cream: "#FFFFFF",
  white: "#FFFFFF",
  lime: "#5366E8",
  limeSoft: "#E9EDF4",
  cobalt: "#5366E8",
  cobaltSoft: "#E9EDF4",
  muted: "#8490A3",
  faint: "#8490A3",
  line: "#DDE3ED",
  lineDark: "#E9EDF4",
  code: "#192235",
  codeText: "#F1F4FA",
  red: "#D34F5C",
  redSoft: "#FBE8EB",
  amber: "#B77932",
  amberSoft: "#FBF1DF",
  green: "#168B69",
  greenSoft: "#E4F5EF",
  terracotta: "#7869D9",
  ochre: "#B77932",
} as const;

export const F = {
  display: "SpaceGrotesk_700Bold",
  displayLight: "SpaceGrotesk_400Regular",
  serif: "SpaceGrotesk_600SemiBold",
  italic: "SpaceGrotesk_400Regular",
  sans: "Inter_600SemiBold",
  sansRegular: "Inter_400Regular",
  sansBold: "Inter_600SemiBold",
  sansHeavy: "Inter_700Bold",
  mono: "JetBrainsMono_400Regular",
  monoMedium: "JetBrainsMono_500Medium",
  monoBold: "JetBrainsMono_700Bold",
} as const;

export const SPACE = { xxs: 4, xs: 8, sm: 13, md: 21, lg: 34, xl: 55, xxl: 89 } as const;
export const MOTION = { fast: 120, control: 160, surface: 220, page: 320 } as const;
export const RADIUS = { sm: 8, md: 13, lg: 21, xl: 34, pill: 999 } as const;

export type AvatarSpec = { emoji: string; bg: string };

const AVATARS: Record<string, AvatarSpec> = {
  bot: { emoji: "🤖", bg: "#E8E7F5" },
  brain: { emoji: "🧠", bg: "#E7DDF5" },
  zap: { emoji: "⚡", bg: "#FBF0D6" },
  bug: { emoji: "🐛", bg: "#E5F0EA" },
  code: { emoji: "💻", bg: "#E8E7F5" },
  rocket: { emoji: "🚀", bg: "#F9E7E0" },
  moon: { emoji: "🌙", bg: "#E7DDF5" },
  star: { emoji: "✶", bg: "#FBF0D6" },
  fox: { emoji: "🦊", bg: "#F9E7E0" },
  owl: { emoji: "🦉", bg: "#F4E9D3" },
  wave: { emoji: "👋", bg: "#FBF0D6" },
  leaf: { emoji: "🌿", bg: "#E5F0EA" },
};

export const AVATAR_KEYS = Object.keys(AVATARS);

export function avatarFor(key?: string | null): AvatarSpec {
  return AVATARS[key ?? "bot"] ?? AVATARS.bot;
}

export const STAFF_LABEL: Record<string, string | null> = {
  mentor: "Mentor",
  moderator: "Moderator",
  none: null,
};

export const DIFFICULTY_TONE: Record<string, { bg: string; fg: string }> = {
  easy: { bg: C.greenSoft, fg: C.green },
  medium: { bg: C.amberSoft, fg: C.amber },
  hard: { bg: C.redSoft, fg: C.red },
  beginner: { bg: C.greenSoft, fg: C.green },
  intermediate: { bg: C.amberSoft, fg: C.amber },
  advanced: { bg: C.redSoft, fg: C.red },
};

export const PROJECT_STATUS: Record<string, string> = {
  idea: "Idea",
  recruiting: "Recruiting",
  in_progress: "In progress",
  paused: "Paused",
  completed: "Shipped",
};

export const EVENT_KIND: Record<string, string> = {
  workshop: "Workshop",
  meeting: "Meeting",
  hackathon: "Hackathon",
  competition: "Competition",
  showcase: "Showcase",
};
