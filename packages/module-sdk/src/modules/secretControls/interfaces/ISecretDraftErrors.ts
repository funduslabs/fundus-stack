import type { IUiTextKey } from "../../components/interfaces/IUiTextKey.ts";

/** What is wrong with a `ISecretDraft`, as keys of the kit's texts; a field without a problem is missing. */
export interface ISecretDraftErrors {
  /** The problem with the name. */
  readonly name?: IUiTextKey;
  /** The problem with the value. */
  readonly value?: IUiTextKey;
}
