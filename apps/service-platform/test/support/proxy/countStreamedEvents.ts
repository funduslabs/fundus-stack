/** Counts the complete server-sent events (`data:` blocks ended by a blank line) of a streamed body. */
export function countStreamedEvents(body: string): number {
  return body.split("\n\n").filter((block) => block.startsWith("data: ")).length;
}
