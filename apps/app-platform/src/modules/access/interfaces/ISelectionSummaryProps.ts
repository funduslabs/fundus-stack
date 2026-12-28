/** Props of `SelectionSummary`. */
export interface ISelectionSummaryProps {
  /** What is chosen. */
  readonly kind: "roles" | "permissions";
  /** How many are chosen. */
  readonly count: number;
}
