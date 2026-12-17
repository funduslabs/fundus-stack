import type { ApplicationContext } from "../../shared/interfaces/ApplicationContext.ts";

/**
 * A server command: gets the arguments after its name and returns what it
 * did, or throws with the reason when it cannot.
 */
export type ServerCommand = (context: ApplicationContext, args: readonly string[]) => Promise<string>;
