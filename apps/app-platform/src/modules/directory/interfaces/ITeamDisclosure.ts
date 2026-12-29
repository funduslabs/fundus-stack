/** What is below a team in the tree, and whether it shows. */
export interface ITeamDisclosure {
  /** Whether the team has subteams, also while that is unknown. */
  readonly hasSubteams: boolean;
  /** Whether it has members and they are to be shown. */
  readonly hasMembers: boolean;
  /** Whether there are subteams or members to show and hide. */
  readonly canToggle: boolean;
  /** Whether what is below it shows. */
  readonly isOpen: boolean;
  /** Opens or closes it. */
  readonly toggle: () => void;
}
