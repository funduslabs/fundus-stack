import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { ICredentialSectionProps } from "./ICredentialSectionProps.ts";

/** Props of `CredentialTable`. */
export interface ICredentialTableProps<TAttributes> extends Pick<
  ICredentialSectionProps<TAttributes>,
  "title" | "columns" | "skeletons" | "getCells" | "getRowLabel" | "getRowActions"
> {
  /** The credentials of every page read so far. */
  readonly items: readonly IResourceObject<TAttributes>[];
  /** The first of them are still being read. */
  readonly isLoading: boolean;
}
