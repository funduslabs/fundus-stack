import type { IUpdateUserArgs } from "./IUpdateUserArgs.ts";

/** The attributes of `PATCH /organization/users/{id}`. */
export type IUserAttributes = IUpdateUserArgs extends {
  readonly document: { readonly data: { readonly attributes: infer TAttributes } };
}
  ? TAttributes
  : never;
