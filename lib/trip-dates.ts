/**
 * Date-based notes for each trip day. General rules only, no venue specifics.
 */

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Adds `offset` days to an ISO date (YYYY-MM-DD), in UTC to avoid time-zone shifts. */
export function addDays(iso: string, offset: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

export function weekday(iso: string) {
  return WEEKDAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()];
}

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function dateNotes(iso: string): string[] {
  const d = new Date(`${iso}T00:00:00Z`);
  const day = d.getUTCDay();
  const month = d.getUTCMonth() + 1;
  const date = d.getUTCDate();
  const notes: string[] = [];
  if (day === 0) notes.push("Sunday: most shops are closed; museums and restaurants are open.");
  if (day === 1) notes.push("Monday: many museums are closed. Check opening days before you go.");
  if ((month === 11 && date >= 20) || (month === 12 && date <= 23))
    notes.push("Christmas markets are on. Most run until December 23 or 24.");
  if (month === 12 && (date === 24 || date === 25 || date === 26))
    notes.push("Christmas holidays: many places close early or all day.");
  if (month >= 5 && month <= 9) notes.push("Beer garden season: great for long evenings outside.");
  return notes;
}
