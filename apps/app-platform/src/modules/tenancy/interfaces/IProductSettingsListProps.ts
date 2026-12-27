import type { IProductSettingsPage } from "../../../interfaces/IProductSettingsPage.ts";

/** Props of `ProductSettingsList`. */
export interface IProductSettingsListProps {
  /** The products with settings. */
  readonly products: readonly IProductSettingsPage[];
  /** The product of the address, if any. */
  readonly slug: string | undefined;
}
