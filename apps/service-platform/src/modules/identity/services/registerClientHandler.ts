import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { toClientRegistrationResponse } from "./toClientRegistrationResponse.ts";
import { registerApplication } from "./registerApplication.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RegisterClientRequest } from "../interfaces/RegisterClientRequest.ts";

/**
 * `POST /auth/oauth/register`: registers an application of the organization.
 *
 * @param context - The request.
 * @param input - The validated body.
 * @returns The answer, or the OAuth error.
 */
export async function registerClientHandler(
  context: RequestContext,
  input: RegisterClientRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const registered = await registerApplication(context, input.body);
  if (!registered.isOk) return registered;
  return ok({
    status: 201,
    document: toClientRegistrationResponse(registered.value),
    headers: { "cache-control": "no-store" },
  });
}
