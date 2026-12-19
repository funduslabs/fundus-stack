/**
 * Counts the complete server-sent events (blocks with a `data:` line, ended
 * by a blank line) of a streamed body; `event:` or `id:` lines may come first.
 */
export function countStreamedEvents(body: string): number {
  return body
    .split("\n\n")
    .slice(0, -1)
    .filter((block) => block.split("\n").some((line) => line.startsWith("data:"))).length;
}
