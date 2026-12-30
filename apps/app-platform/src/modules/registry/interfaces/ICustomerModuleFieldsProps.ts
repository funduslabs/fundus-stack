import type { ICustomerModuleDraft } from "./ICustomerModuleDraft.ts";
import type { ICustomerModuleFieldErrors } from "./ICustomerModuleFieldErrors.ts";

/** Props of `CustomerModuleFields`. */
export interface ICustomerModuleFieldsProps {
  /** The form as typed. */
  readonly draft: ICustomerModuleDraft;
  /** Errors by field. */
  readonly errors: ICustomerModuleFieldErrors;
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: ICustomerModuleFieldErrors;
  /** Whether the module is registered now, so its slug is asked for. */
  readonly isNew: boolean;
  /** Called with the changed form. */
  readonly onChange: (draft: ICustomerModuleDraft) => void;
}
