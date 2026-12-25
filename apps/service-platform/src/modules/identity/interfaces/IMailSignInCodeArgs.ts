import type { ICountSignInCodeArgs } from "./ICountSignInCodeArgs.ts";
import type { IQueueSignInCodeMailArgs } from "./IQueueSignInCodeMailArgs.ts";

/** The code a sign-in got and the mail it may go out with. */
export interface IMailSignInCodeArgs
  extends ICountSignInCodeArgs, Omit<IQueueSignInCodeMailArgs, "to" | "isMailed"> {}
