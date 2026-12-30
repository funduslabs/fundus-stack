import type { ISkeletonShape } from "@fundusstack/module-sdk/components";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { IReadCollection } from "../../../interfaces/IReadCollection.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";

/** Props of `CredentialSection`. */
export interface ICredentialSectionProps<TAttributes> {
  /** The heading of the section and the caption of its table. */
  readonly title: string;
  /** What the credentials are. */
  readonly description: ReactNode;
  /** The query of the credentials. */
  readonly query: UseInfiniteQueryResult<InfiniteData<IReadCollection<TAttributes>, string>>;
  /** The headings of the columns. */
  readonly columns: readonly string[];
  /** What the cells of every column look like, for the placeholders while the credentials load; `text` by default. */
  readonly skeletons?: readonly ISkeletonShape[] | undefined;
  /** What the section says without a credential. */
  readonly empty: string;
  /** The cells of a credential's row. */
  readonly getCells: (item: IResourceObject<TAttributes>) => readonly ReactNode[];
  /** The name of a credential's row, for its menu. */
  readonly getRowLabel: (item: IResourceObject<TAttributes>) => string;
  /** The menu of a credential's row; none without the right to act. */
  readonly getRowActions: IRowActions<IResourceObject<TAttributes>>["getRowActions"];
  /** Actions of the whole section. */
  readonly actions?: ReactNode;
}
