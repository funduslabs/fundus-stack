import type { INewMfaFactor } from "./INewMfaFactor.ts";
import type { IStepUpRequest } from "./IStepUpRequest.ts";

/** The steps of adding an authenticator app and what they hold. */
export interface IAddAuthenticator {
  /** The step that shows: the name, a new proof of identity if the platform wants one, the QR code, the recovery codes. */
  readonly step: "name" | "stepUp" | "scan" | "codes";
  /** The name typed so far. */
  readonly name: string;
  /** Takes the name after every change. */
  readonly setName: (name: string) => void;
  /** Adds the app under the name. */
  readonly submitName: () => void;
  /** Whether the app is being added, also while that waits for the proof. */
  readonly isAdding: boolean;
  /** Why the app could not be added. */
  readonly error: Error | null;
  /** The proof the platform wants first. */
  readonly request: IStepUpRequest;
  /** The added app, with its secret. */
  readonly factor: INewMfaFactor | undefined;
  /** The recovery codes, once the first code is confirmed. */
  readonly codes: readonly string[] | undefined;
  /** Takes the recovery codes. */
  readonly setCodes: (codes: readonly string[]) => void;
  /** Forgets everything, for the next app. */
  readonly reset: () => void;
}
