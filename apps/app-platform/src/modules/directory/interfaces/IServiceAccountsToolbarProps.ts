/** Props of `ServiceAccountsToolbar`. */
export interface IServiceAccountsToolbarProps {
  /** The search as typed. */
  readonly search: string;
  /** Called with the changed search. */
  readonly onSearchChange: (search: string) => void;
}
