import { attempt, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IProxyConfig } from "../config/interfaces/IProxyConfig.ts";
import { addressAuthorityAnswerSchema } from "../schemas/addressAuthorityAnswerSchema.ts";
import type { IAddressAuthorities } from "./interfaces/IAddressAuthorities.ts";
import type { IAddressAuthorityAnswer } from "./interfaces/IAddressAuthorityAnswer.ts";
import type { IAddressAuthorityCache } from "./interfaces/IAddressAuthorityCache.ts";
import type { IAddressAuthorityQuestion } from "./interfaces/IAddressAuthorityQuestion.ts";
import type { IInternalTransport } from "./interfaces/IInternalTransport.ts";

/** Where `service-platform` answers which authority is registered for an address. */
const ADDRESS_AUTHORITY_PATH = "/_internal/address-certificate-authorities";

/**
 * Creates the lookup of the certificate authorities that services of the
 * installation registered for addresses of tenants (note "API gateway",
 * Certificate authorities of customers). The question is the tenant and the
 * exact origin of the URL, so another port, host or tenant finds nothing.
 * `service-platform` answers it only over mutual TLS with the proxy's
 * certificate: without `proxy.tls` there are no registered authorities,
 * and every server needs a certificate of a public one. A blocked origin is
 * `outbound_address_blocked`, and a platform that does not answer is an
 * error, never "no authority".
 *
 * @param input - The configuration, the internal transport to the platform and the cache.
 * @returns The lookup.
 */
export function createAddressAuthorities(input: {
  readonly config: IProxyConfig;
  readonly transport: IInternalTransport;
  readonly cache: IAddressAuthorityCache;
}): IAddressAuthorities {
  const { cache, transport } = input;
  return {
    authorityOf: async ({ tenantId, url }) => {
      if (url.protocol !== "https:" || !transport.isMutual) return ok(undefined);
      const question = { tenantId, origin: url.origin };
      const cached = await cache.read(question);
      if (cached !== undefined) return authorityIn(cached, url);
      const askedAt = Date.now();
      const answer = await askPlatform(input, question);
      if (!answer.isOk) return answer;
      await cache.write(question, { answer: answer.value, askedAt });
      return authorityIn(answer.value, url);
    },
    close: cache.close,
  };
}

/** The authority the answer names, `undefined` for the public ones, or that the origin is blocked. */
function authorityIn(
  answer: IAddressAuthorityAnswer,
  url: URL,
): IResult<string | undefined, IError<"outbound_address_blocked">> {
  if (!answer.isBlocked) return ok(answer.certificateAuthority ?? undefined);
  return err({ code: "outbound_address_blocked", detail: `Calls to ${url.origin} are blocked.` });
}

/** The platform's answer, or `bad_gateway` when it cannot be reached or answers anything else. */
async function askPlatform(
  input: { readonly config: IProxyConfig; readonly transport: IInternalTransport },
  question: IAddressAuthorityQuestion,
): Promise<IResult<IAddressAuthorityAnswer, IError<"bad_gateway">>> {
  const { config, transport } = input;
  const asked = await attempt(async () => {
    const answer = await transport.fetch(new URL(ADDRESS_AUTHORITY_PATH, config.platformUrl), {
      method: "POST",
      // The header the proxy removes from every request of a client.
      headers: { "content-type": "application/json", accept: "application/json", "x-fundus-admission": "1" },
      body: JSON.stringify(question),
      signal: AbortSignal.timeout(config.durations.forwardTimeout),
    });
    const body: unknown = answer.status === 200 ? await answer.json() : await answer.body?.cancel();
    return { status: answer.status, answer: addressAuthorityAnswerSchema.safeParse(body) };
  });
  if (asked.isOk && asked.value.answer.success) return ok(asked.value.answer.data);
  return err({
    code: "bad_gateway",
    detail: "service-platform does not say which certificate authority to trust.",
    cause: asked.isOk ? asked.value.status : asked.error,
  });
}
