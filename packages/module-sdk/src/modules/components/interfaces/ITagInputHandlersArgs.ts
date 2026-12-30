import type { ITagInputKeysArgs } from "./ITagInputKeysArgs.ts";

/** What the handlers of a `TagInput` read and change. */
export interface ITagInputHandlersArgs extends ITagInputKeysArgs {
  /** Changes the text. */
  readonly changeSearch: (text: string) => void;
}
