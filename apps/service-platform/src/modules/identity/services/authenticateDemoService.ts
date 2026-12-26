import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import { isInternalHost } from "../../../services/isInternalHost.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAuthenticateServiceArgs } from "../interfaces/IAuthenticateServiceArgs.ts";
import type { IDemoService } from "../interfaces/IDemoService.ts";
import { invalidClientError } from "./invalidClientError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { tokenEndpointAudiencesOf } from "./tokenEndpointAudiencesOf.ts";
import { verifyClientAssertion } from "./verifyClientAssertion.ts";

/** The tenant part of the replay record of assertions: the service belongs to the installation, not to a tenant. */
const INSTALLATION = "installation";

/**
 * Authenticates the service that manages the demos
 * (`platform.demos.service`) as its own service account (policy § 9.7 (4)):
 * with a signed assertion that one of the keys configured for it verifies
 * (`private_key_jwt`), and only at the internal address, so its key is
 * useless from outside the installation. No other way counts, and without the
 * configuration nobody is this service.
 *
 * @param context - The request.
 * @param input - The form body.
 * @returns The service, or `invalid_client`.
 */
export async function authenticateDemoService(
  context: IRequestContext,
  input: IAuthenticateServiceArgs,
): Promise<IResult<IDemoService, IRequestError>> {
  const read = readClientAuthentication(context, input.body);
  if (!read.isOk) return read;
  const presented = read.value;
  const config = usePlatformConfig();
  const { service } = config.demos;
  if (service === undefined || !isInternalHost(config, context.url.host)) return err(invalidClientError());
  if (presented?.method !== "private_key_jwt" || presented.clientId !== service.slug) {
    return err(invalidClientError());
  }
  const verified = await verifyClientAssertion({
    assertion: presented.assertion,
    clientId: service.slug,
    tenantId: INSTALLATION,
    keys: createClientKeysResolver(context, { jwks: service.jwks, jwksUri: null }),
    audiences: tokenEndpointAudiencesOf(context),
  });
  return verified.isOk ? ok(service) : verified;
}
