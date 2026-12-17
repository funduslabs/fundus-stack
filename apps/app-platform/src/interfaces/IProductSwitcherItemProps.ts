import type { IHostModule } from "./IHostModule.ts";

/** Props of `ProductSwitcherItem`. */
export interface IProductSwitcherItemProps {
  /** The module the item focuses; `undefined` for "All products". */
  readonly module: IHostModule | undefined;
  /** Whether the item is what the top bar has selected. */
  readonly isCurrent: boolean;
}
