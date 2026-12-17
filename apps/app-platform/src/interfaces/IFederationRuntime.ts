import type { IRemote } from "./IRemote.ts";

/** The parts of the Module Federation runtime the host uses; tests and stories pass a fake. */
export interface IFederationRuntime {
  /** Registers the remotes the host loads modules from. */
  readonly registerRemotes: (remotes: readonly IRemote[]) => void;
  /** Loads an exposed module of a registered remote, e.g. `fundus_notes/module`. */
  readonly loadRemote: <TModule>(id: string) => Promise<TModule | null | undefined>;
}
