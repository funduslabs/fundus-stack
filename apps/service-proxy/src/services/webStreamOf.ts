import type { IncomingMessage } from "node:http";
import { Readable } from "node:stream";

/**
 * The body of an answer of `node:http` as a web stream of its bytes.
 * Node.js types the stream of `Readable.toWeb` apart from the one of the
 * DOM, which is the same class at run time.
 *
 * @param message - The answer.
 * @returns Its body.
 */
export function webStreamOf(message: IncomingMessage): ReadableStream<Uint8Array> {
  const stream: unknown = Readable.toWeb(message);
  if (!(stream instanceof ReadableStream)) throw new TypeError("Readable.toWeb made no ReadableStream.");
  return stream;
}
