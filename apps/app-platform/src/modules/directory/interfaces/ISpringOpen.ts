/** What opens a closed team while something is held over it. */
export interface ISpringOpen {
  /** Something is held over the team: starts to wait, unless it waits already. */
  readonly handleHold: () => void;
  /** The pointer left the team: stops to wait. */
  readonly handleLeave: () => void;
  /** Something was dropped in the team: it stays open. */
  readonly handleDrop: () => void;
}
