import type { ChangeEvent, FormEvent, RefObject } from "react";
import type { IClientCredentialRequest } from "./IClientCredentialRequest.ts";

/** The form that creates a client credential, and the secret once created. */
export interface IClientCredentialIssue extends IClientCredentialRequest {
  /** The name as typed. */
  readonly name: string;
  /** The public key as typed. */
  readonly publicKeyText: string;
  /** Whether the browser refused the key before sending it. */
  readonly isPublicKeyRefused: boolean;
  /** The field of the secret, focused once it shows. */
  readonly secretField: RefObject<HTMLInputElement | null>;
  /** Takes the name from its field. */
  readonly handleNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Takes the public key from its field. */
  readonly handlePublicKeyChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Creates the credential. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Drops the secret and closes the dialog, unless a credential is being created. */
  readonly handleClose: () => void;
}
