/**
 * The `signal` option of an `openapi-fetch` request; none when there is no signal.
 *
 * @param signal - The abort signal of the caller, if any.
 * @returns An object with the `signal`, or an empty object when there is none.
 */
export function signalOption(signal: AbortSignal | undefined): { signal?: AbortSignal } {
  return signal === undefined ? {} : { signal };
}
