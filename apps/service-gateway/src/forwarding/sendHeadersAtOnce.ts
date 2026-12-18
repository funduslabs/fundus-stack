/**
 * Puts an empty chunk before the body: the server writes status and
 * headers with the first chunk, so without it a client would not see the
 * answer begin until the service sent data, and a stream idle from the
 * start would end without any status. Reads only when asked; cancelling it
 * cancels the body.
 *
 * @param body - The body of an answer.
 * @returns The body with the empty chunk before it.
 */
export function sendHeadersAtOnce(body: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  let hasStarted = false;
  let isFlushed = false;
  return new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        if (!hasStarted) {
          hasStarted = true;
          controller.enqueue(new Uint8Array(0));
          return;
        }
        if (!isFlushed) {
          // The server sends the headers it queued on the next tick; a body
          // that fails at once must not reset the connection before that.
          isFlushed = true;
          await new Promise((resolve) => setImmediate(resolve));
        }
        const chunk = await reader.read();
        if (chunk.done) controller.close();
        else controller.enqueue(chunk.value);
      },
      cancel(reason) {
        return reader.cancel(reason);
      },
    },
    { highWaterMark: 0 },
  );
}
