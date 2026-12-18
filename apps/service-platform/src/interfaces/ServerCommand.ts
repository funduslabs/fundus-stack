import type { IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "./ApplicationContext.ts";

/**
 * A server command: gets the arguments after its name and returns what it
 * did, or throws with the reason when it cannot.
 */
export type ServerCommand = (
  context: ApplicationContext,
  args: readonly string[],
) => Promise<IResult<string, RequestError>>;
