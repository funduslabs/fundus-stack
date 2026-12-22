/**
 * Says where a name of a `.env` file stands, for an error that must not
 * repeat its text: Node.js returns the names, not their lines.
 *
 * @param content - The content of the file.
 * @param name - The name as Node.js read it; of a repeated one, the last counts.
 * @returns `line 3`, or `the file` when no line starts with the name.
 */
export function lineInEnvFile(content: string, name: string): string {
  const index = content.split(/\r?\n/).findLastIndex((line) => {
    const entry = line.trim().replace(/^export\s+/, "");
    return entry.startsWith(name) && entry.slice(name.length).trimStart().startsWith("=");
  });
  return index < 0 ? "the file" : `line ${index + 1}`;
}
