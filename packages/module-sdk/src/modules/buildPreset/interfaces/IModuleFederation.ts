import type { ISharedSingleton } from "./ISharedSingleton.ts";

/** The Module Federation options the preset fixes. */
export interface IModuleFederation {
  /** The remote name, `fundus_<slug>`. */
  readonly name: string;
  /** The file name of the remote entry, with a content hash. */
  readonly filename: string;
  /** Only `./module`. */
  readonly exposes: Readonly<Record<string, string>>;
  /** The shared singletons by import path. */
  readonly shared: Readonly<Record<string, ISharedSingleton>>;
  /** The entry `mf-manifest.json`. */
  readonly manifest: { readonly fileName: string };
  /** No federated types: types stop at the module boundary. */
  readonly dts: false;
}
