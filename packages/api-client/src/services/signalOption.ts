/** The `signal` option of an `openapi-fetch` request; none when there is no signal. */
export function signalOption(signal: AbortSignal | undefined): { signal?: AbortSignal } {
  return signal === undefined ? {} : { signal };
}
