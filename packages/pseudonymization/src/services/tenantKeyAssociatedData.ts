import type { IAssociatedData } from "@fundusstack/secrets";

/** What a stored tenant key is bound to, so it does not decrypt for another tenant or version. */
export function tenantKeyAssociatedData(tenantId: string, version: number): IAssociatedData {
  return { tenantId, record: "pseudonym_key", id: String(version) };
}
