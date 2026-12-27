import { FundusError } from "@fundusstack/platform-sdk/core";
import { EXCHANGE_CACHE_MS, hashOfCredential, type IRequestFields } from "@fundusstack/server-sdk/http";
import { z } from "zod";
import { forwardRequest } from "../forwarding/forwardRequest.ts";
import type { IExchange } from "./interfaces/IExchange.ts";
import type { IExchangeCredentialArgs } from "./interfaces/IExchangeCredentialArgs.ts";
import type { IPresentedCredential } from "./interfaces/IPresentedCredential.ts";
import { useExchangeCache } from "../clients/useExchangeCache.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../clients/useInternalTransport.ts";

/** How long before the JWT ends the gateway stops using it, for the way to the platform and its clock. */
const MARGIN_SECONDS = 5;

/** The token endpoint of the authorisation server. */
const TOKEN_PATH = "/api/platform/v1/auth/oauth/token";

/** The `client_id` of the gateway, which its client certificate of the internal authority names. */
const GATEWAY_CLIENT_ID = "service-gateway";

/** The `subject_token_type` of each kind of credential (RFC 8693 §3). */
const SUBJECT_TOKEN_TYPES: Readonly<Record<IPresentedCredential["kind"], string>> = {
  session: "urn:fundus:params:oauth:token-type:session_id",
  operator: "urn:fundus:params:oauth:token-type:session_id",
  bearer: "urn:ietf:params:oauth:token-type:access_token",
  oauth: "urn:ietf:params:oauth:token-type:access_token",
} as const;

/** The answer of the token endpoint to a granted exchange. */
const tokenAnswerSchema = z.looseObject({ access_token: z.string(), expires_in: z.number() });

/** The refusal of a receiver that is no service the caller may reach. */
const invalidTargetSchema = z.looseObject({ error: z.literal("invalid_target") });

/** Headers of the client that do not go to the token endpoint: its credentials and the framing of its body. */
const WITHHELD: readonly string[] = [
  "cookie",
  "authorization",
  "content-type",
  "content-encoding",
  "x-fundus-admission",
  "x-fundus-lookup",
] as const;

/**
 * The JWT of the receiver for one credential (policy § 9.5 (2)): from the
 * cache of this credential, host and receiver, else from the token endpoint
 * of `service-platform` by token exchange (policy § 9.2 (6), RFC 8693). The
 * gateway sends the credential as `subject_token` to the host of the
 * request, as `client_id` `service-gateway`, and authenticates with the
 * client certificate of its mutual TLS connection (`tls_client_auth`). The
 * JWT is cached until shortly before it ends, unless the credential is
 * revoked first. It never goes to the client, and neither it nor the
 * credential is logged.
 *
 * `invalid_target` means the receiver is no service the caller may reach;
 * `invalid_grant` and every other refusal of the credential mean it
 * authenticates nobody. `invalid_client` means the platform does not take
 * the gateway for itself (no mutual TLS, or another certificate): the
 * request is `502`, and the credential is not passed on instead. A `429` of
 * the token endpoint is the client's `429`.
 *
 * @param input - The request, the credential it presented and the service that is to receive the JWT.
 * @returns The JWT, `unknownReceiver`, `refused`, or `failed` with the platform's failing answer; throws `429` or `502`.
 */
export async function exchangeCredential(input: IExchangeCredentialArgs): Promise<IExchange> {
  const { fields, credential, receiver } = input;
  const cache = useExchangeCache();
  const entry = {
    credentialHash: hashOfCredential(credential.value),
    field: `${credential.kind} ${fields.url.host.toLowerCase()} ${receiver}`,
  };
  const cached = await cache.read(entry);
  if (cached !== undefined) return { kind: "token", token: cached };
  const askedAt = Date.now();
  const answer = await askTokenEndpoint(input);
  if (answer.status !== 200) return refusalOf(fields, answer);
  const granted = tokenAnswerSchema.safeParse(await answer.json());
  if (!granted.success)
    throw new FundusError("bad_gateway", "service-platform sent no JWT.", { status: 502 });
  const { access_token: token, expires_in: expiresIn } = granted.data;
  await cache.write({
    ...entry,
    token,
    lifetimeMs: Math.min(EXCHANGE_CACHE_MS, (expiresIn - MARGIN_SECONDS) * 1000) - (Date.now() - askedAt),
  });
  return { kind: "token", token };
}

/** Sends the token exchange of the credential to the token endpoint of `service-platform`. */
function askTokenEndpoint(input: IExchangeCredentialArgs): Promise<Response> {
  const { fields, credential, receiver } = input;
  return forwardRequest({
    fields,
    durations: useGatewayConfig().durations,
    transport: useInternalTransport(),
    base: useGatewayConfig().platformUrl,
    path: TOKEN_PATH,
    service: "service-platform",
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      client_id: GATEWAY_CLIENT_ID,
      subject_token: credential.value,
      subject_token_type: SUBJECT_TOKEN_TYPES[credential.kind],
      audience: receiver,
    }).toString(),
    withhold: new Set(WITHHELD),
    // Its own request, which the platform does not count against the client's rate limit.
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      accept: "application/json",
      "x-fundus-admission": "1",
    },
  });
}

/**
 * What an answer of the token endpoint but `200` means: the platform's
 * failure, the client's `429`, `502` when the platform does not take the
 * gateway for itself, or a refused credential.
 */
async function refusalOf(fields: IRequestFields, answer: Response): Promise<IExchange> {
  if (answer.status >= 500) return { kind: "failed", answer };
  if (answer.status === 429) throw await rateLimitedOf(answer);
  if (answer.status === 401) {
    await answer.body?.cancel();
    fields.logger.error("service-platform does not authenticate the gateway by its client certificate");
    throw new FundusError("bad_gateway", "service-platform cannot be reached.", { status: 502 });
  }
  const refusal: unknown = await answer.json().catch(() => ({}));
  return { kind: invalidTargetSchema.safeParse(refusal).success ? "unknownReceiver" : "refused" };
}

/** The client's `429` for a `429` of the token endpoint, with its `Retry-After`; its body is cancelled. */
async function rateLimitedOf(answer: Response): Promise<FundusError> {
  await answer.body?.cancel();
  const retryAfter = answer.headers.get("retry-after");
  return new FundusError("rate_limited", "Too many requests; try again later.", {
    status: 429,
    ...(retryAfter === null ? {} : { details: { headers: { "retry-after": retryAfter } } }),
  });
}
