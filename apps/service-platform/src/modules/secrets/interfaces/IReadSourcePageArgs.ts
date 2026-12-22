import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ISecretFolder } from "./ISecretFolder.ts";
import type { ISourcePlace } from "./ISourcePlace.ts";

/** Input of `readSourcePage`. */
export interface IReadSourcePageArgs {
  /** The tenant. */
  readonly tenant: ITenant;
  /** Where to look. */
  readonly place: Pick<ISourcePlace, "source" | "entryPath"> & {
    readonly folder: Pick<ISecretFolder, "sourcePath">;
  };
  /** The most entries of the page. */
  readonly size: number;
  /** The cursor of the source, from the page before. */
  readonly after?: string | undefined;
}
