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
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: ICustomerModuleFieldErrors;
  /** A failure that is no field's, in the page's language. */
  readonly failure: string | undefined;
  /** Whether the risk of the module waits for a confirmation. */
  readonly isConfirmingRisk: boolean;
  /** Asks to confirm the risk, or stops asking. */
  readonly setIsConfirmingRisk: (isConfirming: boolean) => void;
  /** Forgets the last refusal; `true` when the form may be sent. */
  readonly check: () => boolean;
  /** Shows a refusal of the platform: at its fields, else as a failure. */
  readonly refuse: (error: Error) => void;
  /** Sets the form to `draft` and forgets errors, failure and confirmation. */
  readonly resetTo: (draft: ICustomerModuleDraft) => void;
}
