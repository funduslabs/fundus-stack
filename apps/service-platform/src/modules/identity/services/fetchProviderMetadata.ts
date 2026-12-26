import { attemptSync, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { fetchThroughWayOut } from "../../../services/fetchThroughWayOut.ts";
import type { IFetchProviderMetadataArgs } from "../interfaces/IFetchProviderMetadataArgs.ts";
import type { IOpenIdProviderMetadata } from "../interfaces/IOpenIdProviderMetadata.ts";
import { openIdProviderMetadataSchema } from "../schemas/openIdProviderMetadataSchema.ts";
import { discoveryUrlOf } from "./discoveryUrlOf.ts";
import { isProviderEndpoint } from "./isProviderEndpoint.ts";

/** Longest an identity provider may take. */
const TIMEOUT_MS = 5000;

/** Largest discovery document read. */
const MAX_BYTES = 65_536;

/**
 * Fetches the discovery document of an identity provider
 * (`<issuer>/.well-known/openid-configuration`) through the way out of the
 * gateway (policy § 9.5 (6)). Its `issuer` must equal the configured issuer
 * exactly, and its endpoints must be URLs the platform may use
 * (`isProviderEndpoint`); otherwise `502` `oauth_discovery_failed`.
 *
 * @param input - The tenant and the issuer.
 * @returns The discovery document, or why it cannot be used.
 */
export async function fetchProviderMetadata(
  input: IFetchProviderMetadataArgs,
): Promise<IResult<IOpenIdProviderMetadata, IRequestError>> {
  const answer = await fetchThroughWayOut({
    url: discoveryUrlOf(input.issuer),
    tenant: input.tenant,
    headers: { accept: "application/json" },
    timeoutMs: TIMEOUT_MS,
    maxBytes: MAX_BYTES,
  });
  if (!answer.isOk) return failure("The discovery document cannot be fetched.", answer.error);
  if (answer.value.status !== 200) return failure(`The discovery document answered ${answer.value.status}.`);
  const json = attemptSync<unknown>(() => JSON.parse(answer.value.body));
  const parsed = json.isOk ? openIdProviderMetadataSchema.safeParse(json.value) : undefined;
  if (parsed?.success !== true) return failure("The discovery document is not valid.", parsed?.error);
  const metadata = parsed.data;
  if (metadata.issuer !== input.issuer) return failure("The discovery document names another issuer.");
  const endpoints = [metadata.authorization_endpoint, metadata.token_endpoint, metadata.jwks_uri];
  if (!endpoints.every(isProviderEndpoint))
    return failure("The discovery document names unusable endpoints.");
  return ok(metadata);
}

/** Why the identity provider cannot be used. */
function failure(detail: string, cause?: unknown): IResult<never, IRequestError> {
  return err({ code: "oauth_discovery_failed", detail, cause });
}
