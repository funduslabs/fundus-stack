import type { ICustomerModuleDraft } from "./ICustomerModuleDraft.ts";

/** Props of `ModuleSlugField` and `ModuleUrlField`. */
export interface IModuleSlugFieldProps {
  /** The form as typed. */
  readonly draft: ICustomerModuleDraft;
  /** The error of the field. */
  readonly error: string | undefined;
  /** Called with the changed form. */
  readonly onChange: (draft: ICustomerModuleDraft) => void;
}
