import type { FormEvent, RefObject } from "react";
import type { ICustomerServiceDraft } from "./ICustomerServiceDraft.ts";
import type { ICustomerServiceFieldErrors } from "./ICustomerServiceFieldErrors.ts";

/** The state of the form that registers a customer service. */
export interface ICustomerServiceForm {
  /** The form element, for focus. */
  readonly form: RefObject<HTMLFormElement | null>;
  /** The form as typed. */
  readonly draft: ICustomerServiceDraft;
  /** Errors by field. */
  readonly errors: ICustomerServiceFieldErrors;
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: ICustomerServiceFieldErrors;
  /** A failure that is no field's, in the page's language. */
  readonly failure: string | undefined;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Changes the form. */
  readonly handleChange: (draft: ICustomerServiceDraft) => void;
  /** Checks the form and registers the service. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Empties the form. */
  readonly reset: () => void;
}
