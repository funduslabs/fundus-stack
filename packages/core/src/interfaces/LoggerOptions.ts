import type { LogEntry } from "./LogEntry.ts";
import type { LogFields } from "./LogFields.ts";
import type { LogLevel } from "./LogLevel.ts";

/** How `createLogger` logs. */
export interface LoggerOptions {
  /** The service that logs, written as `service.name` and `service.version` of every entry. */
  readonly service: { readonly name: string; readonly version: string };
  readonly level?: LogLevel;
  readonly fields?: LogFields;
  /** Where entries go. Defaults to one JSON line per entry on stdout. */
  readonly sink?: (entry: LogEntry) => void;
}
