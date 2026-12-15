import type { Logger } from "@fundusstack/core";
import type { LogCaller } from "./LogCaller.ts";

/** The logger of one request and how it learns who sends the request. */
export interface RequestLogger {
  readonly logger: Logger;
  /** Adds the caller to every later entry of `logger`. */
  readonly identifyCaller: (caller: LogCaller) => void;
}
