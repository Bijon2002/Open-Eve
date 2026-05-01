// For text-based time strings: '2 hours ago', '30 mins ago', '1 day ago'
export function isRecentText(timeText) {
  if (!timeText) return true; // if no time, assume recent
  const t = timeText.toLowerCase();

  if (t.includes('min') || t.includes('just now') || t.includes('moment')) return true;

  if (t.includes('hour')) {
    const h = parseInt(t);
    return !isNaN(h) && h <= 24;
  }

  if (t.includes('day')) return false;
  if (t.includes('week') || t.includes('month') || t.includes('year')) return false;

  return true; // unknown format — include it
}

// For ISO timestamps: '2026-04-30T10:00:00Z' or Unix timestamp number
export function isRecentDate(dateInput) {
  if (!dateInput) return true;
  try {
    const posted = new Date(dateInput).getTime();
    const now = Date.now();
    const diff = now - posted;
    return diff <= 86400000; // 24 hours in milliseconds
  } catch {
    return true;
  }
}

// Combined check — works for any input type
export function isRecent(job) {
  if (job.postedAt) return isRecentDate(job.postedAt);
  return isRecentText(job.timeText);
}
