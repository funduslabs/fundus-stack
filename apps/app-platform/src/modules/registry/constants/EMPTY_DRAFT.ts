import type { ICustomerServiceDraft } from "../interfaces/ICustomerServiceDraft.ts";

/** The form of a customer service before anything is typed. */
export const EMPTY_DRAFT: ICustomerServiceDraft = {
  slug: "",
  name: "",
  url: "",
  certificateAuthority: "",
} as const;
