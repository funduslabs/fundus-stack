import type { ICustomerModuleDraft } from "./ICustomerModuleDraft.ts";

/** Props of `ModuleSlugField` and `ModuleUrlField`. */
export interface IModuleSlugFieldProps {
  /** The form as typed. */
  readonly draft: ICustomerModuleDraft;
  /** The error of the field. */
  readonly error: string | undefined;
  /** What is wrong with the entry now; the field decides when to show it. */
  readonly problem: string | undefined;
  /** Called with the changed form. */
  readonly onChange: (draft: ICustomerModuleDraft) => void;
}
