import type { IRemoval } from "./IRemoval.ts";

/** Props of `RemoveAccessButton`. */
export interface IRemoveAccessButtonProps<TItem> {
  /** The role, permission or assignee to take back. */
  readonly item: TItem;
  /** Its name, for the button's label. */
  readonly name: string;
  /** The removal the button sends. */
  readonly removal: IRemoval<TItem>;
}
