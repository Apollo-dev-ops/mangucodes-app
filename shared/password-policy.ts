export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 256;

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too short" | "Weak" | "Fair" | "Good" | "Strong";
  allowed: boolean;
  hint: string;
};

const COMMON_PASSWORD_PARTS = [
  "password",
  "qwerty",
  "letmein",
  "welcome",
  "iloveyou",
  "admin",
  "monkey",
  "dragon",
  "sunshine",
  "football",
  "mangucodes",
  "thequickbrownfox",
  "correcthorsebatterystaple",
  "thisismypassword",
  "123456",
  "abcdef",
] as const;

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidUsername(value: string): boolean {
  return /^[a-z0-9_]{3,30}$/.test(value);
}

/**
 * Local strength feedback. Passwords are never normalized for login or sent to an external
 * strength service. Registration requires lower/uppercase letters and a special symbol.
 */
export function assessPassword(password: string): PasswordStrength {
  const length = Array.from(password).length;
  if (length < MIN_PASSWORD_LENGTH) {
    return {
      score: 0,
      label: "Too short",
      allowed: false,
      hint: `Use at least ${MIN_PASSWORD_LENGTH} characters. A longer, unique passphrase works well.`,
    };
  }
  if (length > MAX_PASSWORD_LENGTH) {
    return {
      score: 0,
      label: "Weak",
      allowed: false,
      hint: `Use no more than ${MAX_PASSWORD_LENGTH} characters.`,
    };
  }

  const hasLowercase = /\p{Ll}/u.test(password);
  const hasUppercase = /\p{Lu}/u.test(password);
  const hasSpecialSymbol = /[^\p{L}\p{N}\s]/u.test(password);
  if (!hasLowercase || !hasUppercase || !hasSpecialSymbol) {
    const missing = [
      !hasLowercase ? "a lowercase letter" : "",
      !hasUppercase ? "an uppercase letter" : "",
      !hasSpecialSymbol ? "a special symbol" : "",
    ].filter(Boolean);
    return {
      score: 1,
      label: "Weak",
      allowed: false,
      hint: `Add at least ${missing.join(", ").replace(/, ([^,]*)$/u, " and $1")}.`,
    };
  }

  const normalized = password.normalize("NFKC").toLowerCase();
  const compact = normalized.replace(/[\s\W_]+/gu, "");
  const isCommon = COMMON_PASSWORD_PARTS.some((part) => compact.includes(part));
  const isObviousPattern = /(.)\1{4,}/u.test(normalized)
    || /(.{1,3})\1{3,}/u.test(normalized)
    || /^(.{1,8})\1+$/u.test(normalized);
  const hasSequence = /(?:012345|123456|234567|abcdef|bcdefg|cdefgh|qwerty|asdfgh)/u.test(compact);
  const uniqueChars = new Set(Array.from(normalized)).size;
  const classes = [/[\p{Ll}]/u, /[\p{Lu}]/u, /\p{N}/u, /[^\p{L}\p{N}\s]/u].filter((pattern) => pattern.test(password)).length;

  let score = 2;
  if (hasLowercase && hasUppercase && hasSpecialSymbol) score += 1;
  if (length >= 20) score += 1;
  if (length >= 28) score += 1;
  if (uniqueChars >= 12 && uniqueChars / length >= 0.55) score += 1;
  if (classes >= 3) score += 1;
  if (isCommon || isObviousPattern || hasSequence) score = Math.min(score, 1);
  score = Math.min(score, 4);

  const finalScore = score as PasswordStrength["score"];
  const labels: PasswordStrength["label"][] = ["Too short", "Weak", "Fair", "Good", "Strong"];
  const allowed = finalScore >= 3 && !isCommon && !isObviousPattern && !hasSequence;
  let hint = "Good choice. Use a unique password you do not reuse on other sites.";
  if (isCommon || isObviousPattern || hasSequence) {
    hint = "Avoid common words, keyboard patterns, and repeated characters. Try a unique passphrase instead.";
  } else if (finalScore < 3) {
    hint = "Use a less predictable password with at least one lowercase letter, one uppercase letter, and one special symbol.";
  }

  return { score: finalScore, label: labels[finalScore], allowed, hint };
}

export function passwordPolicyMessage(password: string): string | null {
  const assessment = assessPassword(password);
  return assessment.allowed ? null : assessment.hint;
}
