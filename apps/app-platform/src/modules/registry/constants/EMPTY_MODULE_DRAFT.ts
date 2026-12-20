import type { ICustomerModuleDraft } from "../interfaces/ICustomerModuleDraft.ts";

/** The form of a customer module before anything is typed. */
export const EMPTY_MODULE_DRAFT: ICustomerModuleDraft = {
  slug: "",
  name: "",
  description: "",
  url: "",
} as const;
