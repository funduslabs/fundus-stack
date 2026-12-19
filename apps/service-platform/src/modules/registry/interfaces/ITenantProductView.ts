import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import type { IProductDeletion } from "../../../interfaces/IProductDeletion.ts";

/**
 * A product of the installation as an operator sees it for one tenant.
 */
export interface ITenantProductView {
  /** The product. */
  readonly product: IRegisteredProduct;
  /** When it was enabled for the tenant; `undefined` while it is not enabled. */
  readonly enabledAt: Date | undefined;
  /** How many active users of the tenant hold `<slug>.use`; `undefined` while the product is not enabled or before it was counted. */
  readonly activeUsers?: number;
  /** What waits to be deleted of the disabled product; `undefined` when nothing does. */
  readonly deletion?: IProductDeletion | undefined;
}
