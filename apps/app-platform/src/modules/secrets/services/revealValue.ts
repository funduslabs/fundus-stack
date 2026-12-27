import { FundusError } from "@fundusstack/platform-sdk/core";
import { JSON_API_WRITE } from "../constants/JSON_API_WRITE.ts";
import type { ISecretDetail } from "../interfaces/ISecretDetail.ts";
import type { ISecretsClient } from "../interfaces/ISecretsClient.ts";

/**
 * Asks the platform for the value of a secret, of the internal store or of a
 * source, for a `mutationFn`. The platform records who asked.
 *
 * @param client The client of the platform API.
 * @param detail The secret.
 * @returns The value; rejects with the error of the platform.
 */
export async function revealValue(client: ISecretsClient, detail: ISecretDetail): Promise<string> {
  const { data } =
    detail.entryPath === undefined
      ? await client.POST("/api/platform/v1/secrets/{id}/reveal", {
          params: { path: { id: detail.secret.id } },
        })
      : await client.POST("/api/platform/v1/secret-folders/{id}/reveal", {
          params: { path: { id: detail.folderId } },
          headers: JSON_API_WRITE,
          body: {
            data: { type: "secret-entries", attributes: { path: detail.entryPath, name: detail.name } },
          },
        });
  if (data === undefined) throw new FundusError("not_found", detail.reference);
  return data.meta.secret;
}
