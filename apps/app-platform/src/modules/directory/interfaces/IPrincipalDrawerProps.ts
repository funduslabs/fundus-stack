import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { IAccessSlotProps } from "./IAccessSlotProps.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `PrincipalDrawer`. */
export interface IPrincipalDrawerProps extends IAccessSlotProps<ITeamReference> {
  /** The user, team or service account; stays while the drawer closes. */
  readonly principal: IPrincipalReference;
  /** Whether the drawer is open. */
  readonly isOpen: boolean;
  /** Goes back to the team the principal was chosen from; `undefined` when it was chosen from the page. */
  readonly onBack: (() => void) | undefined;
  /** Closes the drawer. */
  readonly onClose: () => void;
}
