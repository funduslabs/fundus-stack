import type { IdleLimitInput } from "./interfaces/IdleLimitInput.ts";

/** The longest delay `setTimeout` keeps; longer ones fire at once. */
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

/**
 * Relays a byte stream chunk by chunk, for a proxy that streams a long-lived
 * answer such as server-sent events. There is no limit on the whole
 * stream, only on the silence between two chunks: when the source sends
 * nothing for `idleTimeoutMs`, the relay fails with a `TimeoutError` and
 * cancels the source. Only the wait for the source counts; a slow reader
 * does not. The relay reads a chunk only when its reader asks for one
 * (backpressure, nothing buffered), and cancelling it cancels the source,
 * so a client that goes away ends the upstream request. The source is
 * unlocked once the relay ended, failed or was cancelled.
 */
export function limitIdleTime(
  source: ReadableStream<Uint8Array>,
  input: IdleLimitInput,
): ReadableStream<Uint8Array> {
  if (!(input.idleTimeoutMs > 0 && input.idleTimeoutMs <= MAX_TIMEOUT_MS)) {
    throw new RangeError(`idleTimeoutMs must be between 1 and ${MAX_TIMEOUT_MS}.`);
  }
  const reader = source.getReader();
  const release = (reason?: unknown): Promise<void> => {
    const cancelled = reader.cancel(reason).catch(() => {});
    reader.releaseLock();
    return cancelled;
  };
  return new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const idle = new Promise<never>((_resolve, reject) => {
          timer = setTimeout(
            () => reject(new DOMException(`No data for ${input.idleTimeoutMs} ms.`, "TimeoutError")),
            input.idleTimeoutMs,
          );
        });
        try {
          const chunk = await Promise.race([reader.read(), idle]);
          if (chunk.done) {
            reader.releaseLock();
            controller.close();
          } else controller.enqueue(chunk.value);
        } catch (error) {
          controller.error(error);
          void release(error);
        } finally {
          clearTimeout(timer);
        }
      },
      cancel(reason) {
        return release(reason);
      },
    },
    { highWaterMark: 0 },
  );
}
