import type { IDevHostOptions } from "./IDevHostOptions.ts";

/** The arguments of `startDevHost`. */
export interface IStartDevHostArgs extends IDevHostOptions {
  /** The project root of the module. */
  readonly root: string;
  /** The slug of the module. */
  readonly slug: string;
  /** The remote name of the module. */
  readonly remoteName: string;
  /** The origin of the module's development server, which the host proxies at `/_module/`. */
  readonly moduleOrigin: string;
  /** The `server.host` of the module's development server, which the development host listens on too. */
  readonly host?: string;
}
