import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { toClientRegistrationResponse } from "./toClientRegistrationResponse.ts";
import { registerApplication } from "./registerApplication.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRegisterClientRequest } from "../interfaces/IRegisterClientRequest.ts";

/**
 * `POST /auth/oauth/register`: registers an application of the organization.
 *
 * @param context - The request.
 * @param input - The validated body.
 * @returns The answer, or the OAuth error.
 */
export async function registerClientHandler(
  context: IRequestContext,
  input: IRegisterClientRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const registered = await registerApplication(context, input.body);
  if (!registered.isOk) return registered;
  return ok({
    status: 201,
    document: toClientRegistrationResponse(registered.value),
    headers: { "cache-control": "no-store" },
  });
}
