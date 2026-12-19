import type { IExchangeCache } from "./interfaces/IExchangeCache.ts";
import type { IRevocationWatch } from "./interfaces/IRevocationWatch.ts";

/**
 * The body of an event stream that the gateway opened with the JWT of an
 * exchanged credential (policy § 9.5 (2)): passed on as it comes, and closed
 * once the authorisation server revoked that credential (sign-out,
 * revocation, deactivation), which the gateway checks every `intervalMs`.
 * The service behind it, which saw only the JWT, cannot tell. Closing the
 * stream cancels the request to the service.
 *
 * @param input - The body of the service, the hash of the exchanged credential, the cache that knows its revocation and the check interval in milliseconds.
 * @returns The body to send to the client.
 */
export function closeOnRevocation(input: {
  readonly body: ReadableStream<Uint8Array>;
  readonly credentialHash: string;
  readonly cache: IExchangeCache;
  readonly intervalMs: number;
}): ReadableStream<Uint8Array> {
  const reader = input.body.getReader();
  let timer: NodeJS.Timeout | undefined;
  let isChecking = false;
  let hasEnded = false;
  const watch: IRevocationWatch = {
    reader,
    credentialHash: input.credentialHash,
    cache: input.cache,
    hasEnded: () => hasEnded,
    end: () => {
      hasEnded = true;
      clearInterval(timer);
    },
  };
  /** Checks for the revocation, unless a check still runs or the stream ended. */
  const check = (controller: ReadableStreamDefaultController<Uint8Array>): void => {
    if (isChecking || hasEnded) return;
    isChecking = true;
    void closeIfRevoked(watch, controller).finally(() => {
      isChecking = false;
    });
  };
  return new ReadableStream<Uint8Array>({
    start: (controller) => {
      timer = setInterval(() => check(controller), input.intervalMs);
    },
    pull: (controller) => pullInto(watch, controller),
    cancel: async (reason) => {
      watch.end();
      await reader.cancel(reason).catch(() => {});
    },
  });
}

/** Closes the stream and cancels the body of the service once the credential is revoked. */
async function closeIfRevoked(
  watch: IRevocationWatch,
  controller: ReadableStreamDefaultController<Uint8Array>,
): Promise<void> {
  const isRevoked = await watch.cache.isRevoked(watch.credentialHash);
  if (!isRevoked || watch.hasEnded()) return;
  watch.end();
  watch.reader.cancel().catch(() => {});
  controller.close();
}

/** Passes the next chunk of the body of the service on, or its end or error. */
async function pullInto(
  watch: IRevocationWatch,
  controller: ReadableStreamDefaultController<Uint8Array>,
): Promise<void> {
  try {
    const { done: isDone, value } = await watch.reader.read();
    if (watch.hasEnded()) return;
    if (isDone) {
      watch.end();
      controller.close();
      return;
    }
    controller.enqueue(value);
  } catch (error) {
    if (watch.hasEnded()) return;
    watch.end();
    controller.error(error);
  }
}
