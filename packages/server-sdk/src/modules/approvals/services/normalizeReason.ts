/** Trims a reason; a missing or blank reason becomes `undefined`.
 *
 * @param reason - The reason as the caller wrote it, if any.
 * @returns The trimmed reason, or `undefined` when it is missing or blank.
 */
export function normalizeReason(reason: string | undefined): string | undefined {
  const trimmed = reason?.trim();
  return trimmed ? trimmed : undefined;
}
