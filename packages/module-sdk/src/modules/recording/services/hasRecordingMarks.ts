import { SDK_BRANDS } from "../../../constants/SDK_BRANDS.ts";
import { fieldOf } from "../../../services/fieldOf.ts";
import { hasBrand } from "../../../services/hasBrand.ts";
import { CUSTOMER_MODULE } from "../../usage/constants/CUSTOMER_MODULE.ts";
import { usageProductOf } from "../../usage/services/usageProductOf.ts";

/**
 * Whether a module says that its pages carry the marks for recordings. Never
 * for the module of a customer, whatever its configuration says.
 *
 * @param configuration The default export of the module's `./module`.
 * @returns Whether its pages and plugins may be recorded.
 */
export function hasRecordingMarks(configuration: unknown): boolean {
  if (!hasBrand(configuration, SDK_BRANDS.module)) return false;
  const slug = fieldOf(configuration, "slug");
  return (
    typeof slug === "string" &&
    usageProductOf(slug) !== CUSTOMER_MODULE &&
    fieldOf(configuration, "hasRecordingMarks") === true
  );
}
