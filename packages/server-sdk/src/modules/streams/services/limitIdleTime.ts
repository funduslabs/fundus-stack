import { attempt } from "@fundusstack/platform-sdk/core";
import type { ILimitIdleTimeArgs } from "../interfaces/ILimitIdleTimeArgs.ts";

/** The longest delay `setTimeout` keeps; longer ones fire at once. */
const MAX_TIMEOUT_MS = 2_147_483_647;

/**
 * Relays a byte stream chunk by chunk, for a proxy that streams a long-lived
 * answer such as server-sent events. There is no limit on the whole
 * stream, only on the silence between two chunks: when the source sends
 * nothing for `idleTimeoutMs`, the relay fails with a `TimeoutError` and
 * cancels the source. Only the wait for the source counts; a slow reader
 * does not. The relay reads a chunk only when its reader asks for one
 * (backpressure, nothing buffered), and cancelling it cancels the source,
 * so a client that goes away ends the upstream request. The source is
 * unlocked once the relay ended, failed or was cancelled. An
 * `idleTimeoutMs` outside 1 to 2³¹ − 1 is clamped to that range.
 *
 * @param source - The stream to relay.
 * @param input - The longest silence between two chunks.
 * @returns The relay.
 */
export function limitIdleTime(
  source: ReadableStream<Uint8Array>,
  input: ILimitIdleTimeArgs,
): ReadableStream<Uint8Array> {
  const idleTimeoutMs = Math.min(Math.max(input.idleTimeoutMs || 1, 1), MAX_TIMEOUT_MS);
  const reader = source.getReader();
  const release = async (reason?: unknown): Promise<void> => {
    const cancelled = attempt(() => reader.cancel(reason));
    reader.releaseLock();
    await cancelled;
  };
  return new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const idle = new Promise<never>((_resolve, reject) => {
          timer = setTimeout(
            () => reject(new DOMException(`No data for ${idleTimeoutMs} ms.`, "TimeoutError")),
            idleTimeoutMs,
          );
        });
        const chunk = await attempt(() => Promise.race([reader.read(), idle]));
        clearTimeout(timer);
        if (!chunk.isOk) {
          controller.error(chunk.error);
          void release(chunk.error);
        } else if (chunk.value.done) {
          reader.releaseLock();
          controller.close();
        } else controller.enqueue(chunk.value.value);
      },
      cancel(reason) {
        return release(reason);
      },
    },
    { highWaterMark: 0 },
  );
}
