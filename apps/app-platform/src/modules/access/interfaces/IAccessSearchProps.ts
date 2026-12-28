/** Props of `AccessSearch`. */
export interface IAccessSearchProps {
  /** What is searched. */
  readonly kind: "roles" | "permissions";
  /** The text as typed. */
  readonly search: string;
  /** Called with the text on every change. */
  readonly onSearchChange: (search: string) => void;
}
