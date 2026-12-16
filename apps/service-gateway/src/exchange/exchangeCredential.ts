import { FundusError } from "@fundusstack/core";
import { EXCHANGE_CACHE_MS, hashOfCredential, sessionCookieNames } from "@fundusstack/server";
import { forwardRequest } from "../forwarding/forwardRequest.ts";
import type { Exchange } from "./interfaces/Exchange.ts";
import type { ExchangeInput } from "./interfaces/ExchangeInput.ts";
import type { PresentedCredential } from "./interfaces/PresentedCredential.ts";

/** How long before the JWT ends the gateway stops using it, for the way to the platform and its clock. */
const MARGIN_SECONDS = 5;

/**
 * The platform JWT for one credential: from the cache of this credential,
 * host and receiver, else from `service-platform`, which the gateway asks
 * with `X-Fundus-Lookup: exchange` and that credential alone. The JWT is
 * cached until shortly before it ends, unless the credential is revoked
 * first. It never goes to the client.
 */
export async function exchangeCredential(
  input: ExchangeInput & { readonly credential: PresentedCredential },
): Promise<Exchange> {
  const { application, fields, credential } = input;
  const cache = application.exchangeCache;
  const entry = {
    credentialHash: hashOfCredential(credential.value),
    field: `${credential.kind} ${fields.url.host.toLowerCase()} platform`,
  };
  const cached = await cache.read(entry);
  if (cached !== undefined) return { kind: "token", token: cached };
  const askedAt = Date.now();
  const answer = await forwardRequest({
    fields,
    durations: application.config.durations,
    transport: application.transport,
    base: application.config.platformUrl,
    path: input.rawPath,
    service: "service-platform",
    method: "GET",
    bodyless: true,
    withhold: new Set(["cookie", "authorization"]),
    headers: {
      "x-fundus-lookup": "exchange",
      "x-fundus-admission": "1",
      ...(credential.kind === "session"
        ? { cookie: `${sessionCookieNames.user}=${encodeURIComponent(credential.value)}` }
        : { authorization: `Bearer ${credential.value}` }),
    },
  });
  if (answer.status >= 500) return { kind: "failed", answer };
  if (answer.status !== 200) {
    await answer.body?.cancel();
    return { kind: answer.status === 400 ? "unsupported" : "refused" };
  }
  const body = (await answer.json()) as { readonly token?: unknown; readonly expiresIn?: unknown };
  if (typeof body.token !== "string" || typeof body.expiresIn !== "number") {
    throw new FundusError("bad_gateway", "service-platform sent no JWT.", { status: 502 });
  }
  await cache.write({
    ...entry,
    token: body.token,
    lifetimeMs:
      Math.min(EXCHANGE_CACHE_MS, (body.expiresIn - MARGIN_SECONDS) * 1000) - (Date.now() - askedAt),
  });
  return { kind: "token", token: body.token };
}
