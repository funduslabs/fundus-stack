import type { ReactNode } from "react";

export interface ITableCellTextProps {
  /** The main text, often a link to the row's page. */
  readonly title: ReactNode;
  /** A quieter line below, e.g. an email address or a description. Left out when empty. */
  readonly description?: ReactNode;
  /** Cuts both lines off with an ellipsis instead of wrapping them, e.g. for URLs. */
  readonly shouldTruncate?: boolean;
  readonly className?: string;
}
