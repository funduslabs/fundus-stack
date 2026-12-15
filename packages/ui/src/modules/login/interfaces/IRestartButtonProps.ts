import type { ILoginScreenProps } from "./ILoginScreenProps.ts";

/** Props of `RestartButton`. */
export interface IRestartButtonProps extends Pick<ILoginScreenProps, "onRestart"> {
  /** A request is in progress; the button is disabled. */
  readonly isPending: boolean;
}
