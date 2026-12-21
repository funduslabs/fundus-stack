import type { IFakeSecretStore } from "../interfaces/IFakeSecretStore.ts";
import type { IFakeStoredSecret } from "../interfaces/IFakeStoredSecret.ts";

/**
 * The secrets of the fake secret source in memory, by tenant and full path.
 *
 * @returns The empty store.
 */
export function createFakeSecretStore(): IFakeSecretStore {
  const secrets = new Map<string, Map<string, IFakeStoredSecret>>();
  return {
    secrets,
    set: (tenantId, key, value) => {
      const ofTenant = secrets.get(tenantId) ?? new Map<string, IFakeStoredSecret>();
      const version = String(Number(ofTenant.get(key)?.version ?? "0") + 1);
      ofTenant.set(key, { value, version, updatedAt: new Date() });
      secrets.set(tenantId, ofTenant);
    },
    remove: (tenantId, key) => {
      secrets.get(tenantId)?.delete(key);
    },
  };
}
