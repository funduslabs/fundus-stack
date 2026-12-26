import type { ILogFields } from "./ILogFields.ts";

/** A structured logger. `msg` is a string literal; every variable value is a field of its own. */
export interface ILogger {
  /** Logs a detail that matters only while debugging. */
  debug(message: string, fields?: ILogFields): void;
  /** Logs an event of the normal operation. */
  info(message: string, fields?: ILogFields): void;
  /** Logs something unexpected that the service handled. */
  warn(message: string, fields?: ILogFields): void;
  /** Logs a failure the service could not handle. */
  error(message: string, fields?: ILogFields): void;
  /** Returns a logger that adds `fields` to every entry. */
  child(fields: ILogFields): ILogger;
}
