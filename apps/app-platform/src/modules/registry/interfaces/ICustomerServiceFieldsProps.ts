import type { ICustomerServiceDraft } from "./ICustomerServiceDraft.ts";
import type { ICustomerServiceFieldErrors } from "./ICustomerServiceFieldErrors.ts";

/** Props of `CustomerServiceFields`. */
export interface ICustomerServiceFieldsProps {
  /** The form as typed. */
  readonly draft: ICustomerServiceDraft;
  /** Errors by field. */
  readonly errors: ICustomerServiceFieldErrors;
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: ICustomerServiceFieldErrors;
  /** Whether the slug can be entered: only when registering. */
  readonly isNew: boolean;
  /** Called with the form after a change. */
  readonly onChange: (draft: ICustomerServiceDraft) => void;
}
