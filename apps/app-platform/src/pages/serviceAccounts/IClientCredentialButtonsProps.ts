import type { RefObject } from "react";
import type { ICredentialKind } from "./ICredentialKind.ts";

/** Props of `ClientCredentialButtons`. */
export interface IClientCredentialButtonsProps {
  /** "Create secret", where focus goes once a revoked credential's row is gone. */
  readonly createButton: RefObject<HTMLButtonElement | null>;
  /** Opens the dialog that creates a credential of a kind. */
  readonly onCreate: (kind: ICredentialKind, opener: HTMLElement) => void;
}
