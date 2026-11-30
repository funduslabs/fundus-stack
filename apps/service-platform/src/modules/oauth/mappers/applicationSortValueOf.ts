import type { Application } from "../interfaces/Application.ts";
import type { ApplicationSortField } from "../interfaces/ApplicationSortField.ts";

/**
 * The cursor value of an application for a sort field; `-infinity` for
 * one never used.
 */
export function applicationSortValueOf(application: Application, field: string): string {
  const values: Readonly<Record<ApplicationSortField, string>> = {
    clientName: application.clientName,
    registeredAt: application.createdAt.toISOString(),
    lastUsedAt: application.lastUsedAt?.toISOString() ?? "-infinity",
    id: application.id,
  };
  return values[field as ApplicationSortField];
}
