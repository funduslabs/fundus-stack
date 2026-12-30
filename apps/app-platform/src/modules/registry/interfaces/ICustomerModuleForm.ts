import type { FormEvent, RefObject } from "react";
import type { ICustomerModuleDraft } from "./ICustomerModuleDraft.ts";
import type { ICustomerModuleFieldErrors } from "./ICustomerModuleFieldErrors.ts";

/** The state of a form of a customer module, which asks to confirm the risk before it sends a URL. */
export interface ICustomerModuleForm {
  /** The form element, for focus. */
  readonly form: RefObject<HTMLFormElement | null>;
  /** The form as typed. */
  readonly draft: ICustomerModuleDraft;
  /** Errors by field. */
  readonly errors: ICustomerModuleFieldErrors;
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: ICustomerModuleFieldErrors;
  /** A failure that is no field's, in the page's language. */
  readonly failure: string | undefined;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Whether the risk of the module waits for a confirmation; nothing is sent before. */
  readonly isConfirmingRisk: boolean;
  /** Changes the form. */
  readonly handleChange: (draft: ICustomerModuleDraft) => void;
  /** Checks the form, then asks to confirm the risk when a URL is sent. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Sends the form after the risk was confirmed. */
  readonly confirmRisk: () => void;
  /** Sends nothing and goes back to the form. */
  readonly cancelRisk: () => void;
  /** Empties the form. */
  readonly reset: () => void;
}
