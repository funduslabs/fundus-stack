import type { IAccessSlotProps } from "./IAccessSlotProps.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `UserDrawerContent`, `TeamDrawerContent` and `ServiceAccountDrawerContent`. */
export interface IPrincipalDrawerContentProps extends IAccessSlotProps<ITeamReference> {
  /** The id of the user, team or service account. */
  readonly id: string;
}
