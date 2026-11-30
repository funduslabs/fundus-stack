import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import type { BodyValidationError } from "./interfaces/BodyValidationError.ts";
import { checkAccept } from "./checkAccept.ts";
import { readHeaderParameters } from "./readHeaderParameters.ts";
import { readPathParameters } from "./readPathParameters.ts";
import { readQueryParameters } from "./readQueryParameters.ts";
import { readRequestBody } from "./readRequestBody.ts";

/**
 * Validates the request of the matched operation with the generated schemas,
 * in this order: `Accept` (406), path (404), query (400), headers (428, 400),
 * body (415, 400). Returns the input its handler receives.
 */
export async function readOperationInput(
  context: ServerRequestContext,
  bodyValidationError: BodyValidationError | undefined,
): Promise<unknown> {
  checkAccept(context);
  const path = readPathParameters(context);
  const query = readQueryParameters(context);
  const headers = readHeaderParameters(context);
  const body = await readRequestBody(context, bodyValidationError);
  return { path, query, headers, body };
}
