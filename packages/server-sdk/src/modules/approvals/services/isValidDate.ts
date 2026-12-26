/** Whether a `Date` holds a real time (not `new Date("garbage")`).
 *
 * @param date - The date to test.
 * @returns `true` when the date holds a real time, `false` for an invalid date.
 */
export function isValidDate(date: Date): boolean {
  return !Number.isNaN(date.getTime());
}
