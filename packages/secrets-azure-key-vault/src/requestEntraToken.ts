import { readFile } from "node:fs/promises";
import { FundusError } from "@fundusstack/core";
import { z } from "zod";
import { azureClouds } from "./azureClouds.ts";
import { createClientAssertion } from "./createClientAssertion.ts";
import type { AzureKeyVaultConfig } from "./interfaces/AzureKeyVaultConfig.ts";
import type { ClientCertificate } from "./interfaces/ClientCertificate.ts";
import type { EntraToken } from "./interfaces/EntraToken.ts";
import type { HttpResponse } from "./interfaces/HttpResponse.ts";
import { sendHttpRequest } from "./sendHttpRequest.ts";

/** Share of a token's lifetime after which the provider gets a new one. */
const RENEW_AT_SHARE = 0.8;

/** The client assertion type of certificate and workload identity logins. */
const JWT_BEARER = "urn:ietf:params:oauth:client-assertion-type:jwt-bearer";

/** The part of a token response the provider reads; managed identity endpoints send numbers as strings. */
const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.coerce.number().positive().optional(),
  expires_on: z.coerce.number().positive().optional(),
});

/** OAuth and Entra error names a refused login may report; anything else is left out. */
const OAUTH_ERRORS = [
  "invalid_request",
  "invalid_client",
  "invalid_grant",
  "invalid_scope",
  "invalid_resource",
  "unauthorized_client",
  "unsupported_grant_type",
  "access_denied",
  "interaction_required",
  "temporarily_unavailable",
  "server_error",
] as const;

/** The OAuth error fields of a refused login, safe to report. */
const tokenErrorSchema = z.object({
  error: z.enum(OAUTH_ERRORS).optional().catch(undefined),
  error_codes: z.array(z.number().int()).max(10).optional().catch(undefined),
});

/**
 * Gets a Key Vault access token from Microsoft Entra ID with the configured
 * auth: client credentials (secret or certificate assertion), a workload
 * identity's federated token, or a managed identity endpoint. A refused
 * login is `secret_provider_auth_failed` with Entra's error code only; the
 * credentials and Entra's description appear in no message.
 */
export async function requestEntraToken(
  config: AzureKeyVaultConfig,
  certificate: ClientCertificate | undefined,
): Promise<EntraToken> {
  const { auth } = config;
  const { audience } = azureClouds[config.cloud];
  const startedAt = Date.now();
  let response: HttpResponse;
  if (auth.method === "managedIdentity") {
    const query = new URLSearchParams({
      "api-version": auth.identityHeader === undefined ? "2018-02-01" : "2019-08-01",
      resource: audience,
      ...(auth.clientId === undefined ? {} : { client_id: auth.clientId }),
    });
    response = await sendHttpRequest({
      url: `${auth.endpoint}?${query.toString()}`,
      method: "GET",
      headers:
        auth.identityHeader === undefined
          ? { Metadata: "true" }
          : { "X-IDENTITY-HEADER": auth.identityHeader },
      timeout: config.timeout,
      service: "The managed identity endpoint",
    });
  } else {
    const tokenEndpoint = `${config.authorityHost}/${auth.entraTenantId}/oauth2/v2.0/token`;
    const credential =
      auth.method === "clientSecret"
        ? { client_secret: auth.clientSecret }
        : {
            client_assertion_type: JWT_BEARER,
            client_assertion:
              auth.method === "workloadIdentity"
                ? await readFederatedToken(auth.tokenFile)
                : createClientAssertion({
                    certificate: certificate as ClientCertificate,
                    clientId: auth.clientId,
                    tokenEndpoint,
                  }),
          };
    response = await sendHttpRequest({
      url: tokenEndpoint,
      method: "POST",
      form: {
        grant_type: "client_credentials",
        client_id: auth.clientId,
        scope: `${audience}/.default`,
        ...credential,
      },
      timeout: config.timeout,
      service: "Entra ID",
    });
  }
  if (response.status >= 500 || response.status === 429) {
    throw new FundusError("secret_provider_unavailable", "Entra ID could not answer the login.", {
      status: 503,
      details: { method: auth.method, entraStatus: response.status },
    });
  }
  const parsed = response.status === 200 ? tokenResponseSchema.safeParse(response.body) : undefined;
  const endsAt = parsed?.success === true ? endOf(parsed.data, startedAt) : undefined;
  if (parsed?.success !== true || endsAt === undefined || endsAt <= Date.now()) {
    const error = tokenErrorSchema.safeParse(response.body ?? {});
    throw new FundusError("secret_provider_auth_failed", `Entra ID refused the ${auth.method} login.`, {
      status: 502,
      details: {
        method: auth.method,
        entraStatus: response.status,
        ...(error.success && error.data.error !== undefined ? { entraError: error.data.error } : {}),
        ...(error.success && error.data.error_codes !== undefined
          ? { entraErrorCodes: error.data.error_codes }
          : {}),
      },
    });
  }
  return {
    token: parsed.data.access_token,
    renewAt: startedAt + (endsAt - startedAt) * RENEW_AT_SHARE,
  };
}

/**
 * When the token ends (epoch milliseconds): the earlier of `expires_in`
 * counted from the request's start and the absolute `expires_on`, because
 * a managed identity endpoint may hand out a cached token whose
 * `expires_in` counts from when it was issued.
 */
function endOf(
  data: { readonly expires_in?: number | undefined; readonly expires_on?: number | undefined },
  startedAt: number,
): number | undefined {
  const ends = [
    ...(data.expires_in === undefined ? [] : [startedAt + data.expires_in * 1000]),
    ...(data.expires_on === undefined ? [] : [data.expires_on * 1000]),
  ];
  return ends.length === 0 ? undefined : Math.min(...ends);
}

/** The workload identity's federated token, read anew at every login because it is rotated. */
async function readFederatedToken(file: string): Promise<string> {
  try {
    return (await readFile(file, "utf8")).trim();
  } catch (error) {
    throw new FundusError("secret_provider_auth_failed", "The federated token file is unreadable.", {
      status: 502,
      details: { method: "workloadIdentity", tokenFile: file },
      cause: error,
    });
  }
}
