import type { IReauthentication } from "./IReauthentication.ts";

/** Props of `StepUpField`. */
export interface IStepUpFieldProps {
  /** Which proof the user enters. */
  readonly kind: IReauthentication["kind"];
  /** What the user entered so far. */
  readonly value: string;
  /** Why the platform refused it, if it did. */
  readonly error: string | undefined;
  /** The field is locked while the proof is checked. */
  readonly disabled: boolean;
  /** Called with the new value after every change. */
  readonly onChange: (value: string) => void;
  /** Called when the user switches to the other kind of proof. */
  readonly onKindChange: (kind: IReauthentication["kind"]) => void;
}
