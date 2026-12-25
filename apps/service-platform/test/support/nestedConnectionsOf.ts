import { existsSync, readFileSync } from "node:fs";

/** What `reportNestedConnection` of the service logs. */
const MESSAGE = "a second database connection was taken inside a transaction";

/** How much of each log was read before, in characters. */
const readUntil = new Map<string, number>();

/**
 * The entries a platform wrote since the last call about a second database
 * connection inside a transaction. Such code stops the platform for everybody
 * once the pool is full, so a scenario that causes one fails.
 */
export function nestedConnectionsOf(logFiles: readonly string[]): string[] {
  return logFiles.flatMap((logFile) => {
    if (!existsSync(logFile)) return [];
    const log = readFileSync(logFile, "utf8");
    const start = readUntil.get(logFile) ?? 0;
    // A line that is still being written is read the next time.
    const end = log.lastIndexOf("\n") + 1;
    readUntil.set(logFile, end);
    return log
      .slice(start, end)
      .split("\n")
      .filter((line) => line.includes(MESSAGE));
  });
}
