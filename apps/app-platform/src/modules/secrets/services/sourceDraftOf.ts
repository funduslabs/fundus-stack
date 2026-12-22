import type { ISecretSourceResource } from "../interfaces/ISecretSourceResource.ts";
import type { ISourceDraft } from "../interfaces/ISourceDraft.ts";

/**
 * The form of a secret source as it is.
 *
 * @param source The source.
 * @returns What the form starts with.
 */
export function sourceDraftOf({ attributes }: ISecretSourceResource): ISourceDraft {
  return {
    slug: attributes.slug ?? "",
    name: attributes.name ?? "",
    url: attributes.url ?? "",
    isMtlsEnabled: attributes.isMtlsEnabled ?? false,
    configurationUrl: attributes.configurationUrl ?? "",
  };
}
