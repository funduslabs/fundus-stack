import type { IApplication } from "../interfaces/IApplication.ts";
import type { IApplicationSortField } from "../interfaces/IApplicationSortField.ts";

/**
 * The cursor value of an application for a sort field; `-infinity` for
 * one never used.
 *
 * @param application - The application the value is taken from.
 * @param field - The sort field; an unknown one falls back to the id.
 * @returns The value as text, for the cursor.
 */
export function applicationSortValueOf(application: IApplication, field: string): string {
  const values: Readonly<Record<string, string>> = {
    clientName: application.clientName,
    registeredAt: application.createdAt.toISOString(),
    lastUsedAt: application.lastUsedAt?.toISOString() ?? "-infinity",
    id: application.id,
  } satisfies Record<IApplicationSortField, string>;
  return values[field] ?? application.id;
}
