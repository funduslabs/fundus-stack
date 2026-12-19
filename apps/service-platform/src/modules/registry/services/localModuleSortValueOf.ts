import type { ILocalModule } from "../interfaces/ILocalModule.ts";

/**
 * The cursor value of a local module for a sort field.
 *
 * @param localModule - The local module on the page.
 * @param field - The sort field: `createdAt`, `slug`, or any other for the id.
 * @returns The value the cursor holds for the field; a time as ISO 8601.
 */
export function localModuleSortValueOf(localModule: ILocalModule, field: string): string {
  if (field === "createdAt") return localModule.createdAt.toISOString();
  return field === "slug" ? localModule.slug : localModule.id;
}
