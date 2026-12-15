import { FundusError } from "@fundusstack/core";
import { formatSecretReference } from "../formatSecretReference.ts";
import type { ResolvedSecret } from "../interfaces/ResolvedSecret.ts";
import type { SecretReference } from "../interfaces/SecretReference.ts";
import type { SecretResolveContext } from "../interfaces/SecretResolveContext.ts";
import type { SecretResolver } from "../interfaces/SecretResolver.ts";
import { parseSecretReference } from "../parseSecretReference.ts";
import type { SecretProviderClientConfig } from "./interfaces/SecretProviderClientConfig.ts";
import { secretProviderAddressOf } from "./secretProviderAddressOf.ts";
import { secretProviderErrorOf } from "./secretProviderErrorOf.ts";

const TIMEOUT_MS = 10_000;
const MEDIA_TYPE = "application/vnd.api+json";

/**
 * The client of the secret provider contract
 * (`openapi/secretProvider.v1.json`): a `vault://` reference goes in, the
 * secret comes out. It asks the provider on every call and never logs,
 * caches or stores the secret. Errors: `secret_provider_missing` without a
 * configured address, `invalid_secret_reference`, `secret_not_found`,
 * `secret_provider_auth_failed`, `secret_provider_rejected` and
 * `secret_provider_unavailable`.
 *
 * ```ts
 * const resolver = createSecretProviderClient({ address: config.secretProvider?.address, token });
 * const { value } = await resolver.resolve("vault://kv/jira#token", { tenantId });
 * ```
 */
export function createSecretProviderClient(config: SecretProviderClientConfig): SecretResolver {
  const url = config.address === undefined ? undefined : secretProviderAddressOf(config.address);
  return {
    resolve: async (input, context) => {
      if (url === undefined) {
        throw new FundusError("secret_provider_missing", "No secret provider is configured.", {
          status: 500,
        });
      }
      const reference = referenceTextOf(input);
      const response = await requestOf(url, reference, config, context);
      if (response.status !== 200) throw await secretProviderErrorOf(response);
      return secretOf(response);
    },
  };
}

/** The text of a `vault://` reference; anything else is never sent. */
function referenceTextOf(input: SecretReference | string): string {
  const text =
    typeof input === "string" ? input : input.scheme === "vault" ? formatSecretReference(input) : "";
  if (parseSecretReference(text)?.scheme !== "vault") {
    throw new FundusError("invalid_secret_reference", "The secret reference is malformed.", { status: 400 });
  }
  return text;
}

/** Sends the request; a failed connection or a timeout is `secret_provider_unavailable`. */
async function requestOf(
  url: string,
  reference: string,
  config: SecretProviderClientConfig,
  context: SecretResolveContext,
): Promise<Response> {
  const token = await config.token(context);
  const timeout = AbortSignal.timeout(config.timeout ?? TIMEOUT_MS);
  try {
    return await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, accept: MEDIA_TYPE, "content-type": MEDIA_TYPE },
      body: JSON.stringify({ data: { type: "secret-resolutions", attributes: { reference } } }),
      redirect: "manual",
      signal: context.signal === undefined ? timeout : AbortSignal.any([context.signal, timeout]),
    });
  } catch (error) {
    throw new FundusError("secret_provider_unavailable", "The secret provider could not be reached.", {
      status: 503,
      details: { timedOut: timeout.aborted },
      cause: error,
    });
  }
}

/** `meta.secret` of an answer. A parse error is dropped, as it quotes the body. */
async function secretOf(response: Response): Promise<ResolvedSecret> {
  const body: unknown = await response.json().catch(() => undefined);
  const secret = (body as { meta?: { secret?: unknown } } | null | undefined)?.meta?.secret;
  if (typeof secret !== "string" || secret === "") {
    throw new FundusError("secret_provider_rejected", "The secret provider answered without a secret.", {
      status: 502,
    });
  }
  return { value: secret };
}
