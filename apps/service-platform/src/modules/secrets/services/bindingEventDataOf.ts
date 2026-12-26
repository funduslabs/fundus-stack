import { formatSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";

/**
 * What the events of a binding say: which service uses which secret for what.
 *
 * @param binding - The binding.
 * @returns The data of the event.
 */
export function bindingEventDataOf(binding: ISecretBinding): Record<string, unknown> {
  return {
    secretBindingId: binding.id,
    ...(binding.secretId === null ? {} : { secretId: binding.secretId }),
    secretFolderId: binding.folderId,
    reference: formatSecretUri({ folder: binding.folderPath, name: binding.name }),
    consumer: binding.consumer,
    ...(binding.object === "" ? {} : { object: binding.object }),
    ...(binding.declaredName === "" ? {} : { declaredName: binding.declaredName }),
  };
}
