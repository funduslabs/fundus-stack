import type { LogEntry } from "./LogEntry.ts";
import type { LogFields } from "./LogFields.ts";
import type { LogLevel } from "./LogLevel.ts";

/** How `createLogger` logs. */
export interface LoggerOptions {
  level?: LogLevel;
  fields?: LogFields;
  /** Where entries go. Defaults to one JSON line per entry on stdout/stderr. */
  sink?: (entry: LogEntry) => void;
}
