import type { AssociatedData } from "@fundusstack/secrets";

/**
 * What the encrypted private part of a signing key is bound to: its row.
 * Signing keys belong to the installation, not to a tenant.
 */
export function signingKeyBindingOf(keyId: string): AssociatedData {
  return { record: "signing_key", id: keyId };
}
