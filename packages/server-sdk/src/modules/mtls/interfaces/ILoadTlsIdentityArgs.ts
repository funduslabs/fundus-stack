import type { IError } from "@fundusstack/platform-sdk/core";
import type { ITlsFiles } from "./ITlsFiles.ts";

/** The arguments of `loadTlsIdentity`. */
export interface ILoadTlsIdentityArgs {
  /** Where the files are and how often they are checked. */
  readonly files: ITlsFiles;
  /** Called when changed files cannot be read; the identity keeps the files it has. */
  readonly onReloadFailure?: (error: IError) => void;
  /** The current time in milliseconds; `Date.now` when absent. */
  readonly now?: () => number;
}
