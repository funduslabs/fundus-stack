import type { IDevHostOptions } from "./IDevHostOptions.ts";

/** The arguments of `registerDevHost`. */
export interface IRegisterDevHostArgs {
  /** The project root of the module. */
  readonly root: string;
  /** The slug of the module. */
  readonly slug: string;
  /** The remote name of the module. */
  readonly remoteName: string;
  /** The options of the development host, or `false` for none. */
  readonly devHost: IDevHostOptions | false;
}
