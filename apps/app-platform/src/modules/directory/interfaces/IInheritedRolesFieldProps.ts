/** Props of `InheritedRolesField`. */
export interface IInheritedRolesFieldProps {
  /** The id of the chosen parent team; `undefined` for a top-level team, which inherits nothing. */
  readonly parentId: string | undefined;
  /** Whether it stands inside the field of the team's own roles, with a smaller heading. */
  readonly isNested?: boolean;
}
