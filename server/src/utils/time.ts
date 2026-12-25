/** India Standard Time is UTC+05:30 with no daylight saving. */
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Start of the IST calendar day containing `at`, as a UTC instant. */
export function startOfIstDay(at: Date): Date {
  const istMs = at.getTime() + IST_OFFSET_MS;
  return new Date(Math.floor(istMs / DAY_MS) * DAY_MS - IST_OFFSET_MS);
}

/** Start of the next IST calendar day. */
export function startOfNextIstDay(at: Date): Date {
  return new Date(startOfIstDay(at).getTime() + DAY_MS);
}
