import type { IPermission } from "@fundusstack/platform-sdk";

/** Props of `PermissionChecklist`. */
export interface IPermissionChecklistProps {
  /** Every permission to show. */
  readonly permissions: readonly IPermission[];
  /** The search that the permissions must match, with its matches marked; none by default. */
  readonly search?: string;
  /** The ids checked. */
  readonly selected: ReadonlySet<string>;
  /** Changes the ids checked. */
  readonly onSelectedChange: (selected: ReadonlySet<string>) => void;
  /** Permissions shown checked and locked, e.g. those a subject holds already. */
  readonly locked?: ReadonlySet<string>;
  /** Locks every checkbox. */
  readonly disabled?: boolean;
}
