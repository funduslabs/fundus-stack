import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { H3Event } from "nitro";
import type { IOperationsContext } from "../interfaces/IOperationsContext.ts";
import { readHttpOperations } from "./readHttpOperations.ts";
import { readRequestContext } from "./readRequestContext.ts";
import { internalError } from "./internalError.ts";

/**
 * The request context of a request with the operations of the modules that
 * the Nitro plugin put on its event, for the services of the HTTP layer
 * that authenticate, answer lookups and sign client certificates.
 *
 * @param event - The request event.
 * @returns The context, or why the request fields or the operations cannot be read.
 */
export function readOperationsContext(event: H3Event): IResult<IOperationsContext, IRequestError> {
  const context = readRequestContext(event);
  if (!context.isOk) return context;
  const httpOperations = readHttpOperations(event);
  if (httpOperations === undefined)
    return err(internalError("The Nitro plugin put no HTTP operations on the event."));
  return ok({ ...context.value, httpOperations });
}
