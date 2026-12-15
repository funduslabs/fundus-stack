import type { LogFields } from "./LogFields.ts";
import type { LogLevel } from "./LogLevel.ts";

/** One line of a log. */
export interface LogEntry extends LogFields {
  level: LogLevel;
  time: string;
  msg: string;
  "service.name": string;
  "service.version": string;
}
