import type { ISharedSingleton } from "./ISharedSingleton.ts";

/** What the preset fixes in the emitted `mf-manifest.json`. */
export interface IManifestExpectation {
  /** The remote name. */
  readonly name: string;
  /** The shared singletons by import path. */
  readonly shared: Readonly<Record<string, ISharedSingleton>>;
}
