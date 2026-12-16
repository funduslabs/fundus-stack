import type { ReadableStream as NodeReadableStream } from "node:stream/web";

/**
 * The body of an undici response as a stream of the global `Response`:
 * reads only when asked, and cancelling it cancels the body.
 *
 * @param body - The body of the undici response.
 * @returns The stream, or `null` for a response without a body.
 */
export function toResponseBody(
  body: NodeReadableStream<Uint8Array> | null,
): ReadableStream<Uint8Array> | null {
  if (body === null) return null;
  const reader = body.getReader();
  return new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        const chunk = await reader.read();
        if (chunk.done) controller.close();
        else controller.enqueue(chunk.value);
      },
      cancel: (reason) => reader.cancel(reason),
    },
    { highWaterMark: 0 },
  );
}
