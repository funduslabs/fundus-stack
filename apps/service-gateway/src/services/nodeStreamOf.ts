import { Readable } from "node:stream";
import { ReadableStream as NodeReadableStream } from "node:stream/web";

/**
 * A web stream of bytes as a stream of Node.js, to pipe into a request of
 * `node:http`. Node.js types its web streams apart from those of the DOM,
 * which are the same class at run time.
 *
 * @param body - The body of a request.
 * @returns The body as a stream of Node.js.
 */
export function nodeStreamOf(body: ReadableStream<Uint8Array>): Readable {
  const stream: unknown = body;
  if (!(stream instanceof NodeReadableStream)) throw new TypeError("The body is no ReadableStream.");
  return Readable.fromWeb(stream);
}
