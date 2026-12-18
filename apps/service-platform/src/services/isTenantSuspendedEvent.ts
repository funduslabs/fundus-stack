import type { IEventEnvelope } from "@fundusstack/core";

/** The states in which a tenant is shut: suspended, marked for deletion or being deleted. */
const SHUT_STATES: readonly unknown[] = ["suspended", "deletion_due", "being_deleted"] as const;

/**
 * Whether an event says that an operator shut its tenant:
 * `platform.tenant.updated` that changed `status` to `suspended`, to
 * `deletion_due` or to `being_deleted`. The consumers that end what a
 * suspended tenant held, such as its sessions and tokens, react to it.
 */
export function isTenantSuspendedEvent(event: IEventEnvelope): boolean {
  if (event.type !== "platform.tenant.updated") return false;
  const data = event.data as { readonly changed?: unknown; readonly status?: unknown } | null;
  return Array.isArray(data?.changed) && data.changed.includes("status") && SHUT_STATES.includes(data.status);
}
