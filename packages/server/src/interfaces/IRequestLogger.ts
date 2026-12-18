import type { ILogger } from "@fundusstack/core";
import type { ILogCaller } from "./ILogCaller.ts";

/** The logger of one request and how it learns who sends the request. */
export interface IRequestLogger {
  readonly logger: ILogger;
  /** Adds the caller to every later entry of `logger`. */
  readonly identifyCaller: (caller: ILogCaller) => void;
}
