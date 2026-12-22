import { formatSecretUri } from "@fundusstack/secrets";
import type { IJsonApiResource } from "@fundusstack/server";
import type { ISecret } from "../interfaces/ISecret.ts";

/**
 * The JSON:API resource of a secret. It never holds the value.
 *
 * @param secret - The secret.
 * @returns The resource.
 */
export function toSecretResource(secret: ISecret): IJsonApiResource {
  return {
    type: "secrets",
    id: secret.id,
    attributes: {
      name: secret.name,
      path: secret.folderPath,
      reference: formatSecretUri({ folder: secret.folderPath, name: secret.name }),
      description: secret.description,
      version: String(secret.version),
      createdAt: secret.createdAt.toISOString(),
      updatedAt: secret.updatedAt.toISOString(),
    },
    relationships: { folder: { data: { type: "secret-folders", id: secret.folderId } } },
    links: { self: `/api/platform/v1/secrets/${secret.id}` },
  };
}
