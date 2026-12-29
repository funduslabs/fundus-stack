import type { ReactNode } from "react";

/** Props of `PermissionTag`. */
export interface IPermissionTagProps {
  /** How many permissions there are. */
  readonly count: number;
  /** Whether these are all permissions of the organisation. */
  readonly isEvery: boolean;
  /** Whether the tag says "5 Permissions" in black instead of "5" in orange, where nothing else says what it counts. */
  readonly isLabelled?: boolean | undefined;
  /** The permissions themselves, rendered once the panel opens. */
  readonly children: ReactNode;
}
