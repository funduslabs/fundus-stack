import type { IHostModule } from "./IHostModule.ts";

/** Props of `SidebarProductGroup`. */
export interface ISidebarProductGroupProps {
  /** The module. */
  readonly product: IHostModule;
  /** The path of the sidebar's current entry. */
  readonly currentPath: string | undefined;
}
