/** Props of `SubteamsToggle` of `TeamList`. */
export interface ISubteamsToggleProps {
  /** The team's name. */
  readonly name: string;
  /** Whether its subteams show. */
  readonly isOpen: boolean;
  /** The id of the element of its subteams. */
  readonly controls: string;
  /** Shows or hides the subteams. */
  readonly onToggle: () => void;
}
