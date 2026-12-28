/** Props of a choice of roles or permissions to give. */
export interface IAccessChoiceProps {
  /** What the subject holds directly already; shown checked and locked. */
  readonly assigned: ReadonlySet<string>;
  /** The search that what is offered must match; empty for everything. */
  readonly search: string;
  /** The ids chosen. */
  readonly selected: ReadonlySet<string>;
  /** Changes the choice. */
  readonly onSelectedChange: (selected: ReadonlySet<string>) => void;
}
