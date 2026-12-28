import type { ISettingsSubPage } from "../../../interfaces/ISettingsSubPage.ts";

/** Props of `ProductSettingsList`. */
export interface IProductSettingsListProps {
  /** The products with settings. */
  readonly products: readonly ISettingsSubPage[];
  /** The product of the address, if any. */
  readonly slug: string | undefined;
}
