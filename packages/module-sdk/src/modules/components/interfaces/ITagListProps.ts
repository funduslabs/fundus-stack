import type { IComboboxOption } from "./IComboboxOption.ts";

/** Props of {@link TagList}. */
export interface ITagListProps {
  /** What the list shows; the description stands beside the label. */
  readonly options: readonly IComboboxOption[];
  /** Shown while there is nothing in the list. */
  readonly emptyText: string;
  /** Classes of the box. */
  readonly className?: string;
}
