import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toClientRegistrationResponse } from "../mappers/toClientRegistrationResponse.ts";
import { registerApplication } from "../services/registerApplication.ts";

/**
 * `POST /auth/oauth/register`: registers an application of the organization.
 */
export const registerClientHandler: OperationHandler<"registerClient"> = async (context, input) => ({
  status: 201,
  document: toClientRegistrationResponse(await registerApplication(context, input.body)),
  headers: { "cache-control": "no-store" },
});
