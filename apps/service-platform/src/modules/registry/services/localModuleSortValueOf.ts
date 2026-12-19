import type { ILocalModule } from "../interfaces/ILocalModule.ts";

/**
 * The cursor value of a local module for a sort field.
 */
export function localModuleSortValueOf(localModule: ILocalModule, field: string): string {
  if (field === "createdAt") return localModule.createdAt.toISOString();
  return field === "slug" ? localModule.slug : localModule.id;
}
