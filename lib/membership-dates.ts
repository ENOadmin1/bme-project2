export function getLagosDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((value) => value.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function getMembershipStatus(
  status: string,
  startsAt: string | null,
  expiresAt: string | null,
  today = getLagosDate(),
) {
  if (expiresAt && expiresAt < today) return "expired";
  if (startsAt && startsAt > today) return "pending";
  return status;
}

export function getRemainingValidityDays(expiresAt: string | null, today = getLagosDate()) {
  if (!expiresAt || expiresAt < today) return null;
  const expiryTime = Date.parse(`${expiresAt}T00:00:00.000Z`);
  const todayTime = Date.parse(`${today}T00:00:00.000Z`);
  return Math.floor((expiryTime - todayTime) / 86_400_000) + 1;
}
