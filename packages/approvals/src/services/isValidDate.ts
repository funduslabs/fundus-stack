/** Whether a `Date` holds a real time (not `new Date("garbage")`). */
export function isValidDate(date: Date): boolean {
  return !Number.isNaN(date.getTime());
}
