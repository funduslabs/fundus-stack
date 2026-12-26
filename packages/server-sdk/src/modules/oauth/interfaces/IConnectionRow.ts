import type { IAssociatedData } from "../../secrets/interfaces/IAssociatedData.ts";

/**
 * The product's connection row a grant is bound to: at least `record`
 * and `id`, e.g. `{ record: "connection", id }`.
 */
export type IConnectionRow = IAssociatedData & {
  /** The record type, e.g. `connection`. */
  readonly record: string;
  /** The row id. */
  readonly id: string;
};
