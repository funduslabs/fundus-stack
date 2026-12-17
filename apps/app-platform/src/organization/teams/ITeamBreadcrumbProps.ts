import type { ITeamParent } from "./ITeamParent.ts";

/** Props of `TeamBreadcrumb`. */
export interface ITeamBreadcrumbProps {
  /** The team's name. */
  readonly name: string;
  /** The team it belongs to, if any. */
  readonly parent: ITeamParent | undefined;
}
