import type { IUpdateServiceAccountArgs } from "./IUpdateServiceAccountArgs.ts";

/** The attributes of `PATCH /organization/service-accounts/{id}`. */
export type IServiceAccountAttributes = IUpdateServiceAccountArgs extends {
  readonly document: { readonly data: { readonly attributes: infer TAttributes } };
}
  ? TAttributes
  : never;
