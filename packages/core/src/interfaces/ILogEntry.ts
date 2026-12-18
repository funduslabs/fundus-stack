import type { ILogFields } from "./ILogFields.ts";
import type { ILogLevel } from "./ILogLevel.ts";

/** One line of a log. */
export interface ILogEntry extends ILogFields {
  readonly level: ILogLevel;
  readonly time: string;
  readonly msg: string;
  readonly "service.name": string;
  readonly "service.version": string;
}
