import type { ILogFields } from "./ILogFields.ts";

/** A structured logger. `msg` is a string literal; every variable value is a field of its own. */
export interface ILogger {
  debug(message: string, fields?: ILogFields): void;
  info(message: string, fields?: ILogFields): void;
  warn(message: string, fields?: ILogFields): void;
  error(message: string, fields?: ILogFields): void;
  /** Returns a logger that adds `fields` to every entry. */
  child(fields: ILogFields): ILogger;
}
