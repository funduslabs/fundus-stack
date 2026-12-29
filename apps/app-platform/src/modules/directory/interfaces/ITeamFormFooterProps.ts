/** Props of `TeamFormFooter`. */
export interface ITeamFormFooterProps {
  /** Whether the form changes a team instead of creating one. */
  readonly isEditing: boolean;
  /** Whether the team is being saved. */
  readonly isSaving: boolean;
  /** Whether the form cannot be sent yet. */
  readonly isIncomplete: boolean;
  /** The user cancelled. */
  readonly onCancel: () => void;
}
