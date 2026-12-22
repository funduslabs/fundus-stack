import type { IUrlSource } from "./IUrlSource.ts";

/** The source a URL comes from. */
export interface IUrlMatch {
  /** The source. */
  readonly source: IUrlSource;
  /** Its address with this URL; `undefined` when the source no longer has one. */
  readonly address: IUrlSource["addresses"][number] | undefined;
}
