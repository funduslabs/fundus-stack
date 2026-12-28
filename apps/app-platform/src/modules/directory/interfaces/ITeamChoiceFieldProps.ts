/** Props of `TeamMembersField` and `TeamRolesField`. */
export interface ITeamChoiceFieldProps {
  /** The values of the chosen options. */
  readonly values: readonly string[];
  /** Takes the values after every change. */
  readonly onValuesChange: (values: readonly string[]) => void;
}
