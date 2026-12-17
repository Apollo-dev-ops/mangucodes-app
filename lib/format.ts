export function timeAgo(value: Date | string | number): string {
  const date = new Date(value);
  const seconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export function formatDate(value: Date | string | number): string {
  return new Date(value).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

export function formatTime(value: Date | string | number): string {
  return new Date(value).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export function formatDateTime(value: Date | string | number): string {
  return `${formatDate(value)} · ${formatTime(value)}`;
}

/** Compact date used in narrow cards (no weekday). */
export function formatDateTimeShort(value: Date | string | number): string {
  const date = new Date(value);
  const day = date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  return `${day} · ${formatTime(value)}`;
}

/** Lesson bodies carry their own H1; the screen already renders the title. */
export function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#\s+[^\n]*\n+/, "");
}

export function countdown(value: Date | string | number): string {
  const ms = new Date(value).getTime() - Date.now();
  if (ms <= 0) return "Live now";
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `in ${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `in ${hours}h`;
  const days = Math.floor(hours / 24);
  return `in ${days}d`;
}

export function initials(name?: string | null): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function compact(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(value);
}
