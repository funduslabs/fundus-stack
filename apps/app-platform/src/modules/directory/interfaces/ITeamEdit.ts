import type { ITeamReference } from "./ITeamReference.ts";

/** A team to rename, as it was read. */
export interface ITeamEdit {
  /** Renames a team. */
  readonly mode: "edit";
  /** The team with its description. */
  readonly team: ITeamReference & { readonly description: string };
  /** Its `ETag`, if the platform sent one. */
  readonly etag: string | undefined;
}
