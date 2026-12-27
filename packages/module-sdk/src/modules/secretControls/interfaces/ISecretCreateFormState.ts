import type { ChangeEvent, FormEvent } from "react";
import type { ISecretDraftErrors } from "./ISecretDraftErrors.ts";

/** What a `SecretCreateForm` holds while the user fills it in, and its handlers. */
export interface ISecretCreateFormState {
  /** The name typed so far. */
  readonly name: string;
  /** The value typed so far. */
  readonly value: string;
  /** The problems to show; none before the user first submits. */
  readonly errors: ISecretDraftErrors;
  /** Takes the new name. */
  readonly handleNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Takes the new value. */
  readonly handleValueChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Shows the problems, or hands name and value to the product when there are none. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
