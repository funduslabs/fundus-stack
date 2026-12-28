import type { ITeam } from "@fundusstack/platform-sdk";

/** Props of `SubteamsToggle` of `TeamList`. */
export interface ISubteamsToggleProps {
  /** The team. */
  readonly team: ITeam;
  /** Whether the members are below the team too. */
  readonly hasMembers: boolean;
  /** Whether what is below the team shows. */
  readonly isOpen: boolean;
  /** Shows or hides it. */
  readonly onToggle: () => void;
}
