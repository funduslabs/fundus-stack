import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "./IWorkContext.ts";

/**
 * A server command: gets the arguments after its name and returns what it
 * did, or throws with the reason when it cannot.
 */
export interface IServerCommand {
  (context: IWorkContext, args: readonly string[]): Promise<IResult<string, IRequestError>>;
}
