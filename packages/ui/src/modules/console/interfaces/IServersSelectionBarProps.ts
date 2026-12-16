/** Props of {@link ServersSelectionBar}. */
export interface IServersSelectionBarProps {
  /** Number of selected servers. */
  readonly count: number;
  /** Clears the selection. */
  readonly onClear: () => void;
}
