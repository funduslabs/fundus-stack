import type { IdleLimitInput } from "./interfaces/IdleLimitInput.ts";

/**
 * Relays a byte stream chunk by chunk, for a proxy that streams a long-lived
 * answer such as server-sent events. There is no limit on the whole
 * stream, only on the silence between two chunks: when the source sends
 * nothing for `idleTimeoutMs`, the relay fails with a `TimeoutError` and
 * cancels the source. Only the wait for the source counts; a slow reader
 * does not. The relay reads a chunk only when its reader asks for one
 * (backpressure, nothing buffered), and cancelling it cancels the source,
 * so a client that goes away ends the upstream request.
 */
export function limitIdleTime(
  source: ReadableStream<Uint8Array>,
  input: IdleLimitInput,
): ReadableStream<Uint8Array> {
  const reader = source.getReader();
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
          if (chunk.done) controller.close();
          else controller.enqueue(chunk.value);
        } catch (error) {
          reader.cancel(error).catch(() => {});
          controller.error(error);
        } finally {
          clearTimeout(timer);
        }
      },
      cancel(reason) {
        return reader.cancel(reason);
      },
    },
    { highWaterMark: 0 },
  );
}
