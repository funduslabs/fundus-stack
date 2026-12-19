import type { IUpdateOrganizationArgs } from "./IUpdateOrganizationArgs.ts";

/** The `settings` member of `PATCH /organization`. */
export type ISettingsChange = IUpdateOrganizationArgs extends {
  readonly document: { readonly data: { readonly attributes: { readonly settings?: infer TSettings } } };
}
  ? TSettings
  : never;
