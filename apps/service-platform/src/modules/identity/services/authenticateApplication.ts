import { toHttpError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ClientRequest } from "../interfaces/ClientRequest.ts";
import { authenticateClient } from "./authenticateClient.ts";

/**
 * Authenticates an application at the token endpoint (`authenticateClient`)
 * that is not blocked (`unauthorized_client` otherwise).
 */
export async function authenticateApplication(
  context: RequestContext,
  input: ClientRequest,
): Promise<Application> {
  const application = await authenticateClient(context, input);
  if (application.status !== "active")
    throw toHttpError(oauthError("unauthorized_client", "The application is blocked."));
  return application;
}
