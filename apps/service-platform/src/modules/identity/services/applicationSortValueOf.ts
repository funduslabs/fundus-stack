import type { IApplication } from "../interfaces/IApplication.ts";
import type { IApplicationSortField } from "../interfaces/IApplicationSortField.ts";

/**
 * The cursor value of an application for a sort field; `-infinity` for
 * one never used.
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
