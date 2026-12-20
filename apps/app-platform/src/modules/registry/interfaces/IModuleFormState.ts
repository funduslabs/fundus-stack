import type { RefObject } from "react";
import type { ICustomerModuleDraft } from "./ICustomerModuleDraft.ts";
import type { ICustomerModuleFieldErrors } from "./ICustomerModuleFieldErrors.ts";

/** What the forms of a customer module share: the form as typed, its errors and the confirmation of the risk. */
export interface IModuleFormState {
  /** The form element, for focus. */
  readonly form: RefObject<HTMLFormElement | null>;
  /** The form as typed. */
  readonly draft: ICustomerModuleDraft;
  /** Changes the form. */
  readonly setDraft: (draft: ICustomerModuleDraft) => void;
  /** Errors by field. */
  readonly errors: ICustomerModuleFieldErrors;
  /** A failure that is no field's, in the page's language. */
  readonly failure: string | undefined;
  /** Whether the risk of the module waits for a confirmation. */
  readonly isConfirmingRisk: boolean;
  /** Asks to confirm the risk, or stops asking. */
  readonly setIsConfirmingRisk: (isConfirming: boolean) => void;
  /** Shows what the form can check itself; `true` when it may be sent. */
  readonly check: (isNew: boolean) => boolean;
  /** Shows a refusal of the platform: at its fields, else as a failure. */
  readonly refuse: (error: Error) => void;
  /** Sets the form to `draft` and forgets errors, failure and confirmation. */
  readonly resetTo: (draft: ICustomerModuleDraft) => void;
}
