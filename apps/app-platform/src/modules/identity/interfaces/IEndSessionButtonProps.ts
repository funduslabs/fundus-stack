import type { IOwnSession } from "./IOwnSession.ts";

/** Props of `EndSessionButton`. */
export interface IEndSessionButtonProps {
  /** The session the button signs out. */
  readonly session: IOwnSession;
}
