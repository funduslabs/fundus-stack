import type { OperationResult } from "@fundusstack/server";
import { toClientRegistrationResponse } from "../mappers/toClientRegistrationResponse.ts";
import { registerApplication } from "../services/registerApplication.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RegisterClientRequest } from "../interfaces/RegisterClientRequest.ts";

/**
 * `POST /auth/oauth/register`: registers an application of the organization.
 */
export async function registerClientHandler(
  context: RequestContext,
  input: RegisterClientRequest,
): Promise<OperationResult> {
  return {
    status: 201,
    document: toClientRegistrationResponse(await registerApplication(context, input.body)),
    headers: { "cache-control": "no-store" },
  };
}
