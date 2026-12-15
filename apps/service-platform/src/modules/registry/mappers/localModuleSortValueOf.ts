import type { LocalModule } from "../interfaces/LocalModule.ts";

/**
 * The cursor value of a local module for a sort field.
 */
export function localModuleSortValueOf(localModule: LocalModule, field: string): string {
  if (field === "createdAt") return localModule.createdAt.toISOString();
  return field === "slug" ? localModule.slug : localModule.id;
}
