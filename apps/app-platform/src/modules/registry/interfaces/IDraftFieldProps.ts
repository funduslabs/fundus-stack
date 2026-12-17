import type { ICustomerServiceDraft } from "./ICustomerServiceDraft.ts";

/** Props of one field of the form of a customer service. */
export interface IDraftFieldProps {
  /** The form as typed. */
  readonly draft: ICustomerServiceDraft;
  /** The error of the field, if any. */
  readonly error: string | undefined;
  /** Called with the form after a change. */
  readonly onChange: (draft: ICustomerServiceDraft) => void;
}
