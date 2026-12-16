import { err, type IResult, ok } from "@fundusstack/core";
import type { H3Event } from "h3";
import type { RequestFields } from "../interfaces/RequestFields.ts";
import type { RequestError } from "../jsonApi/interfaces/RequestError.ts";
import { findRequestState } from "./findRequestState.ts";

/**
 * The request fields of a request (request id, trace, loggers, client
 * address).
 *
 * @param event - The event of the request.
 * @returns The fields, or an `internal` error when the request fields
 *   middleware did not run before, which is a mistake in the middleware setup.
 */
export function readRequestFields(event: H3Event): IResult<RequestFields, RequestError> {
  const state = findRequestState(event);
  if (state !== undefined) return ok(state.fields);
  return err({ code: "internal", detail: "The request fields middleware did not run for this request." });
}
