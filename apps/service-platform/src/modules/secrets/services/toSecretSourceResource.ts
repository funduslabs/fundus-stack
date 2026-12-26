import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";

/**
 * The JSON:API resource of a secret source.
 *
 * @param source - The source.
 * @returns The resource.
 */
export function toSecretSourceResource(source: ISecretSource): IJsonApiResource {
  return {
    type: "secret-sources",
    id: source.id,
    attributes: {
      slug: source.slug,
      name: source.name,
      url: source.url,
      isMtlsEnabled: source.isMtlsEnabled,
      configurationUrl: source.configurationUrl,
      createdAt: source.createdAt.toISOString(),
      updatedAt: source.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/secret-sources/${source.id}` },
  };
}
