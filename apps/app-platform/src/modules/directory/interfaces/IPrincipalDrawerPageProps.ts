import type { ReactNode } from "react";
import type { IAccessSlotProps } from "./IAccessSlotProps.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `PrincipalDrawerPage`. */
export interface IPrincipalDrawerPageProps extends IAccessSlotProps<ITeamReference> {
  /** The content of the page, its `PageHeader` first. */
  readonly children: ReactNode;
}
