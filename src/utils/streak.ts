function localDayKey(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function previousDayKey(key: string) {
  const d = new Date(`${key}T12:00:00`);
  d.setDate(d.getDate() - 1);
  return localDayKey(d);
}

export function currentStreak(sessions: { createdAt: string }[]) {
  if (!sessions.length) return 0;
  const days = new Set(sessions.map((s) => localDayKey(s.createdAt)));
  const today = localDayKey(new Date());
  const yesterday = previousDayKey(today);
  let cursor: string | null = null;
  if (days.has(today)) cursor = today;
  else if (days.has(yesterday)) cursor = yesterday;
  else return 0;
  let streak = 0;
  while (cursor && days.has(cursor)) {
    streak++;
    cursor = previousDayKey(cursor);
  }
  return streak;
}

export function streakDaysLabel(count: number) {
  if (count === 1) return "1 day";
  return `${count} days`;
}

export function streakBannerLabel(count: number) {
  if (count === 1) return "1 day streak";
  return `${count} day streak`;
}
