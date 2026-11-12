const dayFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

const monthFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: string) {
  return dayFormat.format(new Date(date));
}

export function formatMonth(date: string) {
  return monthFormat.format(new Date(date));
}
