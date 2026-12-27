import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";

/**
 * Turns a local module into its `local-modules` resource.
 *
 * @param localModule - The local module as stored.
 * @returns The `local-modules` resource.
 */
export function toLocalModuleResource(localModule: ILocalModule): IJsonApiResource {
  return {
    type: "local-modules",
    id: localModule.id,
    attributes: {
      slug: localModule.slug,
      url: localModule.url,
      isEnabled: localModule.isEnabled,
      createdAt: localModule.createdAt.toISOString(),
      updatedAt: localModule.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/auth/local-modules/${localModule.id}` },
  };
}
