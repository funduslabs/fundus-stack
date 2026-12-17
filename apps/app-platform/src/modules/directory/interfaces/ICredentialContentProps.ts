import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { ICredentialSectionProps } from "./ICredentialSectionProps.ts";

/** Props of `CredentialContent`. */
export interface ICredentialContentProps<TAttributes> extends ICredentialSectionProps<TAttributes> {
  /** The credentials of every page read so far. */
  readonly items: readonly IResourceObject<TAttributes>[];
}
