import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { H3Event } from "h3";
import type { IRequestFields } from "../interfaces/IRequestFields.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import { findRequestState } from "./findRequestState.ts";

/**
 * The request fields of a request (trace, loggers, client
 * address).
 *
 * @param event - The event of the request.
 * @returns The fields, or an `internal` error when the request fields
 *   middleware did not run before, which is a mistake in the middleware setup.
 */
export function readRequestFields(event: H3Event): IResult<IRequestFields, IRequestError> {
  const state = findRequestState(event);
  if (state !== undefined) return ok(state.fields);
  return err({ code: "internal", detail: "The request fields middleware did not run for this request." });
}
