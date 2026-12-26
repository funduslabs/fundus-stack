/**
 * What a ciphertext is bound to, such as `{ tenantId, record, id }`. It is
 * authenticated but not stored: decryption needs the same entries, so a
 * ciphertext copied to another tenant or row does not decrypt. Key order
 * does not matter.
 */
export type IAssociatedData = Readonly<Record<string, string>>;
