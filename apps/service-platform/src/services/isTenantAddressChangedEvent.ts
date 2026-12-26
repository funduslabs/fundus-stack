import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

/**
 * Whether an event says that its tenant got another address:
 * `platform.tenant.updated` that changed `host` (`platform.setup.address`).
 * The issuer of the tenant is derived from the address, so the consumers that
 * end its sessions and tokens react to it.
 *
 * @param event - The envelope of the event.
 * @returns Whether the event changed the tenant's `host`.
 */
export function isTenantAddressChangedEvent(event: IEventEnvelope): boolean {
  if (event.type !== "platform.tenant.updated") return false;
  const { data } = event;
  const changed: unknown =
    typeof data === "object" && data !== null ? Reflect.get(data, "changed") : undefined;
  return Array.isArray(changed) && changed.includes("host");
}
