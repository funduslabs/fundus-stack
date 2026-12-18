/** Trims a reason; a missing or blank reason becomes `undefined`. */
export function normalizeReason(reason: string | undefined): string | undefined {
  const trimmed = reason?.trim();
  return trimmed ? trimmed : undefined;
}
