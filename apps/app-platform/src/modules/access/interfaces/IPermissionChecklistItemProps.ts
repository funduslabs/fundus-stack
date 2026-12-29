import type { IPermission } from "@fundusstack/platform-sdk";

/** Props of `PermissionChecklistItem`. */
export interface IPermissionChecklistItemProps {
  /** The permission. */
  readonly permission: IPermission;
  /** The search whose matches are marked; empty for none. */
  readonly search: string;
  /** The ids checked. */
  readonly selected: ReadonlySet<string>;
  /** Changes the ids checked. */
  readonly onSelectedChange: (selected: ReadonlySet<string>) => void;
  /** Whether it is shown checked and locked. */
  readonly isLocked: boolean;
  /** Locks the checkbox. */
  readonly disabled: boolean;
}
