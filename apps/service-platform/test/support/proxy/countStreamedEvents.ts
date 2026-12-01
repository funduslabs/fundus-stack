/** Counts the complete server-sent events (`data:` blocks ended by a blank line) of a streamed body. */
export function countStreamedEvents(body: string): number {
  return body
    .split("\n\n")
    .slice(0, -1)
    .filter((block) => block.startsWith("data: ")).length;
}
