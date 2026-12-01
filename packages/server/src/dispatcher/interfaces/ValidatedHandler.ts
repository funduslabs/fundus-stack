import type { ServerRequestContext } from "../../interfaces/ServerRequestContext.ts";
import type { OperationResult } from "./OperationResult.ts";

/**
 * A handler as the dispatcher calls it: any operation's handler, once the
 * input has been validated with that operation's schemas.
 */
export type ValidatedHandler<TContext extends ServerRequestContext = ServerRequestContext> = (
  context: TContext,
  input: unknown,
) => Promise<OperationResult>;
