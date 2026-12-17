/**
 * Whether an answer is a stream of server-sent events (`text/event-stream`,
 * with or without parameters). Such a stream may be silent between two
 * events for long, so it has its own idle limit.
 *
 * @param headers - The headers of the answer.
 * @returns `true` for server-sent events.
 */
export function isEventStream(headers: Headers): boolean {
  const mediaType = headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  return mediaType === "text/event-stream";
}
