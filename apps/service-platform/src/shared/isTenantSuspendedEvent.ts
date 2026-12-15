import type { EventEnvelope } from "@fundusstack/core";

/**
 * Whether an event says that an operator suspended its tenant:
 * `platform.tenant.updated` that changed `status` to `suspended`. The
 * consumers that end what a suspended tenant held, such as its sessions and
 * tokens, react to it.
 */
export function isTenantSuspendedEvent(event: EventEnvelope): boolean {
  if (event.type !== "platform.tenant.updated") return false;
  const data = event.data as { readonly changed?: unknown; readonly status?: unknown } | null;
  return Array.isArray(data?.changed) && data.changed.includes("status") && data.status === "suspended";
}
