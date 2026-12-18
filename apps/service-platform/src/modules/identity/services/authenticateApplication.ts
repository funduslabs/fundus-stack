import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ClientRequest } from "../interfaces/ClientRequest.ts";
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
  context: RequestContext,
  input: ClientRequest,
): Promise<IResult<Application, IRequestError>> {
  const application = await authenticateClient(context, input);
  if (!application.isOk) return application;
  if (application.value.status !== "active")
    return err(oauthError("unauthorized_client", "The application is blocked."));
  return ok(application.value);
}
