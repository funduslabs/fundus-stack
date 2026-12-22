import type { ReactNode } from "react";
import type { ISecretRow } from "./ISecretRow.ts";
import type { ISecretRowsQuery } from "./ISecretRowsQuery.ts";

/** Props of `SecretTable`. */
export interface ISecretTableProps {
  /** The caption of the table. */
  readonly caption: string;
  /** The folders, shown first. */
  readonly folders: readonly ISecretRow[];
  /** The secrets, read page by page. */
  readonly secrets: ISecretRowsQuery;
  /** Shows where each one is, for search results. */
  readonly isPathShown?: boolean;
  /** Shown when there is neither a folder nor a secret. */
  readonly emptyState: ReactNode;
}
