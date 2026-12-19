import type { IUpdateTeamArgs } from "./IUpdateTeamArgs.ts";

/** The attributes of a team update document. */
export type ITeamAttributes = IUpdateTeamArgs extends {
  readonly document: { readonly data: { readonly attributes: infer TAttributes } };
}
  ? TAttributes
  : never;
