import type { ILoadedDevHostModule } from "./ILoadedDevHostModule.ts";

/** The props of `DevHostLayout`. */
export interface IDevHostLayoutProps {
  /** The module of the development host, loaded and checked. */
  readonly loaded: ILoadedDevHostModule;
  /** Why the pages of the module could not be mounted. */
  readonly pagesError?: string;
}
