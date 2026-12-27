import { formatSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { PRINCIPAL_RESOURCE_TYPES } from "../constants/PRINCIPAL_RESOURCE_TYPES.ts";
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
    relationships: {
      folder: { data: { type: "secret-folders", id: secret.folderId } },
      updatedBy: { data: editorIdentifierOf(secret) },
    },
    links: { self: `/api/platform/v1/secrets/${secret.id}` },
  };
}

/** Who changed the secret last, or null when that is unknown or the principal was erased. */
function editorIdentifierOf(secret: ISecret): { readonly type: string; readonly id: string } | null {
  const { updatedByType, updatedById } = secret;
  if (updatedByType === null || updatedById === null) return null;
  return { type: PRINCIPAL_RESOURCE_TYPES[updatedByType], id: updatedById };
}
