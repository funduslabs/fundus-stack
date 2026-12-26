import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { OUTAGE_RETRY_MS } from "../constants/OUTAGE_RETRY_MS.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import type { ICachedSecret } from "../interfaces/ICachedSecret.ts";
import type { ISecretClientContext } from "../interfaces/ISecretClientContext.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";
import { askSecret } from "./askSecret.ts";
import { isOutage } from "./isOutage.ts";

/**
 * The secret from the cache while it is fresh, otherwise from the platform.
 * Everyone who asks for the same secret meanwhile shares one request. During
 * an outage (`isOutage`) the earlier value is used up to its greatest age;
 * any other error drops it. A failure is never cached.
 *
 * @param context - What the secret client shares, the cache included.
 * @param tenantId - The tenant of the secret.
 * @param question - What the service asks for.
 * @returns The secret, or why there is none.
 */
export function cachedSecret(
  context: ISecretClientContext,
  tenantId: string,
  question: ISecretQuestion,
): Promise<IResult<IBoundSecret, IApiError>> {
  const entries = context.cache.get(tenantId) ?? new Map<string, ICachedSecret>();
  context.cache.set(tenantId, entries);
  const key = keyOf(question);
  const cached = entries.get(key);
  if (cached?.pending !== undefined) return cached.pending;
  const now = Date.now();
  if (cached?.secret !== undefined && now < cached.freshUntil) return Promise.resolve(ok(cached.secret));
  const pending = askSecret(context, tenantId, question).then((answer) => {
    // An event that dropped the entry meanwhile also ends the use of this answer and of the earlier value.
    if (entries.get(key) !== entry) return answer;
    const settled = settledEntryOf(context, { entry, answer, askedAt: now });
    if (settled === undefined) entries.delete(key);
    else entries.set(key, settled);
    dropExpired(context.cache);
    return settled?.secret === undefined ? answer : ok(settled.secret);
  });
  const entry: ICachedSecret = { question, freshUntil: 0, staleUntil: 0, ...cached, pending };
  entries.set(key, entry);
  return pending;
}

/** The key of a question in the cache of its tenant; a declared name holds no `:`. */
function keyOf(question: ISecretQuestion): string {
  return "reference" in question ? question.reference : question.declaredName;
}

/** The entry after an answer, or `undefined` when no value may be used any more. */
function settledEntryOf(
  context: ISecretClientContext,
  asked: {
    readonly entry: ICachedSecret;
    readonly answer: IResult<IBoundSecret, IApiError>;
    readonly askedAt: number;
  },
): ICachedSecret | undefined {
  const { entry, answer, askedAt } = asked;
  const { question, secret, staleUntil } = entry;
  const { ttlMs, staleIfErrorMs } = context;
  if (answer.isOk) {
    const freshUntil = askedAt + ttlMs;
    return {
      question,
      secret: answer.value,
      freshUntil,
      staleUntil: Math.max(freshUntil, askedAt + staleIfErrorMs),
    };
  }
  const now = Date.now();
  if (secret === undefined || now >= staleUntil || !isOutage(answer.error)) return undefined;
  const { retryAfter } = answer.error;
  const retryMs = Math.min(retryAfter === undefined ? OUTAGE_RETRY_MS : retryAfter * 1_000, ttlMs);
  return { question, secret, freshUntil: Math.min(now + retryMs, staleUntil), staleUntil };
}

/** Removes the values too old to be used, so none stays in memory for a tenant no longer served. */
function dropExpired(cache: ISecretClientContext["cache"]): void {
  const now = Date.now();
  for (const [tenantId, entries] of cache) {
    const expired = [...entries].filter(
      ([, entry]) => entry.pending === undefined && entry.staleUntil <= now,
    );
    for (const [key] of expired) entries.delete(key);
    if (entries.size === 0) cache.delete(tenantId);
  }
}
