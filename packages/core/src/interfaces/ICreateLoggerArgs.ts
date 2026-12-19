import type { ILogEntry } from "./ILogEntry.ts";
import type { ILogFields } from "./ILogFields.ts";
import type { ILogLevel } from "./ILogLevel.ts";

/** How `createLogger` logs. */
export interface ICreateLoggerArgs {
  /** The service that logs, written as `service.name` and `service.version` of every entry. */
  readonly service: { readonly name: string; readonly version: string };
  /** The lowest level that is logged; entries below it are dropped. */
  readonly level?: ILogLevel;
  /** Fields added to every entry. */
  readonly fields?: ILogFields;
  /** Where entries go. Defaults to one JSON line per entry on stdout. */
  readonly sink?: (entry: ILogEntry) => void;
}
