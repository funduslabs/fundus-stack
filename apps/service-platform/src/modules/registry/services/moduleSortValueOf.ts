import type { IPositionedModule } from "../interfaces/IPositionedModule.ts";

/**
 * The cursor value of a module for a sort field: its place in the list,
 * padded so that text order is numeric order (`position`), or its slug (`id`).
 */
export function moduleSortValueOf(row: IPositionedModule, field: string): string {
  return field === "position" ? String(row.position).padStart(8, "0") : row.module.slug;
}
