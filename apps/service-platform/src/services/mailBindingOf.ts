import type { IAssociatedData } from "@fundusstack/server-sdk/secrets";

/**
 * What the content of a queued mail is bound to: its tenant (or the operator
 * partition) and its row, so a ciphertext copied to another row does not
 * decrypt.
 *
 * @param tenantId - The tenant, or the operator partition.
 * @param id - Id of the mail.
 * @returns The associated data of the encryption.
 */
export function mailBindingOf(tenantId: string, id: string): IAssociatedData {
  return { tenantId, record: "mail_message", id };
}
