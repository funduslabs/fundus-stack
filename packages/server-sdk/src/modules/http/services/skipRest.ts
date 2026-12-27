import { attempt } from "@fundusstack/platform-sdk/core";

/** The most bytes of the rest that are read. */
const SKIPPED_BYTES = 1_048_576;

/** How long the rest may take to arrive, in milliseconds. */
const SKIPPED_MS = 1_000;

/** Reads on until the body ends (`true`) or `SKIPPED_BYTES` are exceeded (`false`). */
async function reachesEnd(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<boolean> {
  for (let skipped = 0; skipped <= SKIPPED_BYTES;) {
    // One chunk after the other: the reader has one end.
    // oxlint-disable-next-line no-await-in-loop
    const chunk = await reader.read();
    if (chunk.done) return true;
    skipped += chunk.value.byteLength;
  }
  return false;
}

/**
 * Reads the rest of a body that is refused and forgets it. What stays unread
 * is still in the connection, and the next request on it would wait behind
 * it. The rest is read up to `SKIPPED_BYTES` and `SKIPPED_MS`, so that
 * nobody holds the service up with it.
 *
 * @param reader - The reader of the body.
 * @returns Whether the body ended. Otherwise the answer has to close the connection (`Connection: close`).
 */
export async function skipRest(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), SKIPPED_MS);
  });
  try {
    const hasEnded = await Promise.race([reachesEnd(reader), late]);
    // Not awaited: the copy of a body ends only together with its original.
    if (!hasEnded) void attempt(() => reader.cancel());
    return hasEnded;
  } finally {
    clearTimeout(timer);
  }
}
