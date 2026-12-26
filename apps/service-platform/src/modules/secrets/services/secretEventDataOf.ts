import { formatSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { ISecret } from "../interfaces/ISecret.ts";

/**
 * What the events of a secret say about it: where it is and the HMAC of its
 * value, never the value.
 *
 * @param secret - The secret.
 * @returns The data of the event.
 */
export function secretEventDataOf(secret: ISecret): Record<string, unknown> {
  return {
    secretId: secret.id,
    secretFolderId: secret.folderId,
    reference: formatSecretUri({ folder: secret.folderPath, name: secret.name }),
    version: String(secret.version),
    valueHmac: secret.valueHmac,
  };
}
