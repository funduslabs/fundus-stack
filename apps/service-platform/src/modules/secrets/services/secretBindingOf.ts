import type { IAssociatedData } from "@fundusstack/server-sdk/secrets";
import type { ISecretPlace } from "../interfaces/ISecretPlace.ts";

/**
 * What the ciphertexts of a secret are bound to: tenant, folder and id, so
 * neither the value nor its data key can be moved to another row.
 *
 * @param place - The row of the secret.
 * @param record - Which of the two ciphertexts it is.
 * @returns The associated data.
 */
export function secretBindingOf(place: ISecretPlace, record: "value" | "data_key"): IAssociatedData {
  return {
    tenantId: place.tenantId,
    record: `secrets_secret.${record}`,
    folderId: place.folderId,
    id: place.secretId,
  };
}
