/**
 * Whether the host gave up on a module: it is unavailable or defective.
 *
 * @param status The status of the module.
 * @returns `true` for `unavailable` and `defective`.
 */
export function isFailedStatus(status: string): boolean {
  return status === "unavailable" || status === "defective";
}
