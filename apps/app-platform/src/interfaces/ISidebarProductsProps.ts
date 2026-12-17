import type { IHostModule } from "./IHostModule.ts";

/** Props of `SidebarProducts`. */
export interface ISidebarProductsProps {
  /** The product the switcher focused, if any. */
  readonly focused: IHostModule | undefined;
  /** The modules the user can open. */
  readonly products: readonly IHostModule[];
  /** The path of the sidebar's current entry. */
  readonly currentPath: string | undefined;
}
