import type { ICustomerModuleForm } from "./ICustomerModuleForm.ts";

/** The state of the form that changes a customer module; `reset` goes back to the module as read. */
export interface ICustomerModuleSettingsForm extends ICustomerModuleForm {
  /** Whether the form would change the module. */
  readonly isChanged: boolean;
  /** Checks the form and saves the module like `handleSubmit`; `false` if it is not saved (yet: a new URL asks first). */
  readonly save: () => Promise<boolean>;
}
