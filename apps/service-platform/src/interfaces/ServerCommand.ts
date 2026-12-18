import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { WorkContext } from "./WorkContext.ts";

/**
 * A server command: gets the arguments after its name and returns what it
 * did, or throws with the reason when it cannot.
 */
export type ServerCommand = (
  context: WorkContext,
  args: readonly string[],
) => Promise<IResult<string, IRequestError>>;
