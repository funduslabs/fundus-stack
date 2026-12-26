import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { IClientRequest } from "../interfaces/IClientRequest.ts";
import { authenticateClient } from "./authenticateClient.ts";

/**
 * Authenticates an application at the token endpoint (`authenticateClient`)
 * that is not blocked (`unauthorized_client` otherwise).
 *
 * @param context - The request.
 * @param input - The form body and the called endpoint.
 * @returns The application, or why it may not get tokens.
 */
export async function authenticateApplication(
  context: IRequestContext,
  input: IClientRequest,
): Promise<IResult<IApplication, IRequestError>> {
  const application = await authenticateClient(context, input);
  if (!application.isOk) return application;
  if (application.value.status !== "active")
    return err(oauthError("unauthorized_client", "The application is blocked."));
  return ok(application.value);
}
