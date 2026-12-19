import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { H3Event } from "nitro";
import type { IOperationsContext } from "../interfaces/IOperationsContext.ts";
import { readHttpOperations } from "./readHttpOperations.ts";
import { readRequestContext } from "./readRequestContext.ts";

/**
 * The request context of a request with the operations of the modules that
 * the Nitro plugin put on its event, for the services of the HTTP layer
 * that authenticate, answer lookups and sign client certificates.
 *
 * @param event - The request event.
 * @returns The context, or why the request fields cannot be read.
 */
export function readOperationsContext(event: H3Event): IResult<IOperationsContext, IRequestError> {
  const context = readRequestContext(event);
  if (!context.isOk) return context;
  return ok({ ...context.value, httpOperations: readHttpOperations(event) });
}
