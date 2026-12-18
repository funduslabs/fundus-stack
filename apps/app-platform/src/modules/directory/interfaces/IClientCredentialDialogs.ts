import type { IServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { UseMutationResult } from "@tanstack/react-query";
import type { MouseEvent, RefObject } from "react";
import type { IReturnFocus } from "../../../interfaces/IReturnFocus.ts";
import type { ICredentialKind } from "./ICredentialKind.ts";

/** The dialogs of a service account's client credentials. */
export interface IClientCredentialDialogs {
  /** The kind of credential being created, or `null`. */
  readonly creating: ICredentialKind | null;
  /** The credential asked about before revoking, or `null`. */
  readonly revoking: IServiceAccountCredential | null;
  /** "Create secret", where focus goes once a revoked credential's row is gone. */
  readonly createButton: RefObject<HTMLButtonElement | null>;
  /** Puts focus back on the button that opened a dialog. */
  readonly returnFocus: IReturnFocus;
  /** The revocation. */
  readonly revoke: UseMutationResult<void, Error, IServiceAccountCredential>;
  /** Opens the dialog that creates a credential of a kind. */
  readonly handleCreate: (kind: ICredentialKind, opener: HTMLElement) => void;
  /** Closes the dialog that creates a credential. */
  readonly handleCreateClose: () => void;
  /** Asks before revoking a credential. */
  readonly handleRevoke: (credential: IServiceAccountCredential, opener: HTMLElement) => void;
  /** Closes the question. */
  readonly handleRevokeOpenChange: (open: boolean) => void;
  /** Revokes the credential asked about; the question stays open until the platform answered. */
  readonly handleRevokeConfirm: (event: MouseEvent<HTMLButtonElement>) => void;
}
