import type { LogFields } from "./LogFields.ts";

/** A structured logger. `msg` is a string literal; every variable value is a field of its own. */
export interface Logger {
  debug(message: string, fields?: LogFields): void;
  info(message: string, fields?: LogFields): void;
  warn(message: string, fields?: LogFields): void;
  error(message: string, fields?: LogFields): void;
  /** Returns a logger that adds `fields` to every entry. */
  child(fields: LogFields): Logger;
}
