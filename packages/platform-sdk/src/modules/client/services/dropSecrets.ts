import type { IEventEnvelope } from "../../core/interfaces/IEventEnvelope.ts";
import type { ICachedSecret } from "../interfaces/ICachedSecret.ts";
import type { ISecretClientContext } from "../interfaces/ISecretClientContext.ts";
import { fieldOf } from "./fieldOf.ts";

/** Events that change or end one secret or its binding; `data.reference` names it. */
const SECRET_EVENTS: readonly string[] = [
  "platform.secret.updated",
  "platform.secret.deleted",
  "platform.secret_binding.deleted",
] as const;

/** Events that name no secret but may concern each of the tenant: a source that moved, a product or a tenant that ends. */
const TENANT_EVENTS: readonly string[] = [
  "platform.product.disabled",
  "platform.product.purge_due",
  "platform.secret_source.updated",
  "platform.tenant.purge_due",
] as const;

/**
 * Drops the cached values an event makes invalid, and the requests that run
 * for them: their answer may be older than the event, so it is not cached.
 * An event about secrets without a reference drops every secret of the tenant.
 *
 * @param context - What the secret client shares, the cache included.
 * @param event - Any event of the platform.
 */
export function dropSecrets(
  context: ISecretClientContext,
  event: Pick<IEventEnvelope, "type" | "tenantId" | "data">,
): void {
  const { cache } = context;
  const { type, tenantId, data } = event;
  const entries = cache.get(tenantId);
  const isSecretEvent = SECRET_EVENTS.includes(type);
  if (entries === undefined || !(isSecretEvent || TENANT_EVENTS.includes(type))) return;
  const reference = isSecretEvent ? fieldOf(data, "reference") : undefined;
  // Cleared, not replaced: the requests that run find their entry gone.
  if (typeof reference !== "string") return entries.clear();
  for (const [key, entry] of entries) if (mayStandFor(entry, reference)) entries.delete(key);
}

/** Whether an entry is the secret of a reference, or a declared name whose secret is still being asked for. */
function mayStandFor({ question, secret, pending }: ICachedSecret, reference: string): boolean {
  if ("reference" in question) return question.reference === reference;
  return pending !== undefined || secret?.reference === reference;
}
