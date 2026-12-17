/** A remote of Module Federation: its name and the address of its manifest. */
export interface IRemote {
  /** The Module Federation name of the remote. */
  readonly name: string;
  /** The address of its `mf-manifest.json`. */
  readonly entry: string;
}
