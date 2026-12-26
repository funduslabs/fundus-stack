import { formatSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";

/**
 * The JSON:API resource of a binding.
 *
 * @param binding - The binding.
 * @returns The resource.
 */
export function toSecretBindingResource(binding: ISecretBinding): IJsonApiResource {
  return {
    type: "secret-bindings",
    id: binding.id,
    attributes: {
      reference: formatSecretUri({ folder: binding.folderPath, name: binding.name }),
      object: binding.object === "" ? null : binding.object,
      declaredName: binding.declaredName === "" ? null : binding.declaredName,
      createdAt: binding.createdAt.toISOString(),
    },
    relationships: {
      consumer: { data: { type: "service-accounts", id: binding.consumer } },
      folder: { data: { type: "secret-folders", id: binding.folderId } },
      secret: { data: binding.secretId === null ? null : { type: "secrets", id: binding.secretId } },
    },
    links: { self: `/api/platform/v1/secret-bindings/${binding.id}` },
  };
}
