import type { ICustomerModuleDraft } from "./ICustomerModuleDraft.ts";

/** Props of `ModuleSlugField`. */
export interface IModuleSlugFieldProps {
  /** The form as typed. */
  readonly draft: ICustomerModuleDraft;
  /** The error of the slug. */
  readonly error: string | undefined;
  /** Called with the changed form. */
  readonly onChange: (draft: ICustomerModuleDraft) => void;
}
