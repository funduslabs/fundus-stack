/** Props of `TeamsToolbar`. */
export interface ITeamsToolbarProps {
  /** The search as typed. */
  readonly search: string;
  /** Called with the changed search. */
  readonly onSearchChange: (search: string) => void;
  /** Whether the tree also shows the members of the teams. */
  readonly shouldShowMembers: boolean;
  /** Called when that is switched. */
  readonly onShouldShowMembersChange: (shouldShowMembers: boolean) => void;
}
