/** Props of `UserDrawerActions`, `TeamDrawerActions` and `ServiceAccountDrawerActions`. */
export interface IPrincipalDrawerActionsProps {
  /** The id of the user, team or service account. */
  readonly id: string;
  /** Called once it is deleted. */
  readonly onDeleted: () => void;
}
