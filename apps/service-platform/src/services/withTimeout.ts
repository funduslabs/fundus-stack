/**
 * Fails when the promise does not settle within the timeout, for readiness
 * checks against a dependency that hangs.
 *
 * @param promise - The work to wait for.
 * @param timeoutMs - How long to wait, in milliseconds.
 * @returns The promise's value, or a rejection after the timeout.
 */
export function withTimeout<TValue>(promise: Promise<TValue>, timeoutMs: number): Promise<TValue> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer within ${timeoutMs} ms`)), timeoutMs);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
