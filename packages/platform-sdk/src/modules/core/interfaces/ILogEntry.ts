import type { ILogFields } from "./ILogFields.ts";
import type { ILogLevel } from "./ILogLevel.ts";

/** One line of a log. */
export interface ILogEntry extends ILogFields {
  /** The severity of the entry. */
  readonly level: ILogLevel;
  /** When the entry was written, as an ISO 8601 timestamp. */
  readonly time: string;
  /** The message, a string literal without variable values. */
  readonly msg: string;
  /** The name of the service that logs. */
  readonly "service.name": string;
  /** The version of the service that logs. */
  readonly "service.version": string;
}
