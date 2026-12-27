import type { ICustomerServiceForm } from "./ICustomerServiceForm.ts";

/** The state of the form that changes a customer service; `reset` goes back to the service as read. */
export interface ICustomerServiceSettingsForm extends ICustomerServiceForm {
  /** Whether the form would change the service. */
  readonly isChanged: boolean;
  /** Checks the form and saves the service like `handleSubmit`; `false` if it is not saved. */
  readonly save: () => Promise<boolean>;
}
