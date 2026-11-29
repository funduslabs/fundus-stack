import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { OperationResult } from "./OperationResult.ts";

/**
 * A handler as the dispatcher calls it: any operation's handler, once the
 * input has been validated with that operation's schemas.
 */
export type ValidatedHandler = (context: RequestContext, input: unknown) => Promise<OperationResult>;
