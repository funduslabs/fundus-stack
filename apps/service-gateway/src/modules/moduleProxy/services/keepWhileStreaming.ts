/**
 * Passes a body on unchanged and hands its bytes to `onComplete` once it has
 * ended in full: not when it fails, is cancelled, is larger than `maxBytes`
 * or ends with another length than the one announced. The body ends when
 * `onComplete` is done, so the next request finds what it kept.
 *
 * @param body - The body as it comes from the module's server.
 * @param input - The largest body kept, the announced length, and what to do with a complete body.
 * @returns The same bytes.
 */
export function keepWhileStreaming(
  body: ReadableStream<Uint8Array>,
  input: {
    readonly maxBytes: number;
    readonly expectedBytes: number | undefined;
    readonly onComplete: (bytes: Uint8Array<ArrayBuffer>) => Promise<void>;
  },
): ReadableStream<Uint8Array> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  return body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform: (chunk, controller) => {
        size += chunk.byteLength;
        if (size <= input.maxBytes) chunks.push(chunk);
        controller.enqueue(chunk);
      },
      flush: async () => {
        const isWhole = input.expectedBytes === undefined || input.expectedBytes === size;
        if (size <= input.maxBytes && isWhole) await input.onComplete(Buffer.concat(chunks));
      },
    }),
  );
}
