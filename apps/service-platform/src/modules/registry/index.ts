/**
 * @file Public API of the registry module: the products of the
 * installation (manifests, SpiceDB schema), the organizations' licenses,
 * and the proxy's checks, product JWT and forwarding.
 */
export { createLicenseHandler } from "./handlers/createLicenseHandler.ts";
export { getLicenseHandler } from "./handlers/getLicenseHandler.ts";
export { getProductHandler } from "./handlers/getProductHandler.ts";
export { listLicensesHandler } from "./handlers/listLicensesHandler.ts";
export { listProductsHandler } from "./handlers/listProductsHandler.ts";
export { updateLicenseHandler } from "./handlers/updateLicenseHandler.ts";
export type { License } from "./interfaces/License.ts";
export { toTenantLicenseResource } from "./mappers/toTenantLicenseResource.ts";
export { changeTenantLicense } from "./services/changeTenantLicense.ts";
export { giveTenantLicense } from "./services/giveTenantLicense.ts";
export { includedProductsOf } from "./services/includedProductsOf.ts";
export { licenseSeatsOf } from "./services/licenseSeatsOf.ts";
export { listTenantLicenses } from "./services/listTenantLicenses.ts";
export { readTenantLicenseById } from "./services/readTenantLicenseById.ts";
export { viewLicenses } from "./services/viewLicenses.ts";
export { authorizeProductCall } from "./services/authorizeProductCall.ts";
export { forwardToProduct } from "./services/forwardToProduct.ts";
export { mintProductJwt } from "./services/mintProductJwt.ts";
export { hasLicensedAccess } from "./services/hasLicensedAccess.ts";
export { readTenantLicense } from "./services/readTenantLicense.ts";
export { refreshProducts } from "./services/refreshProducts.ts";
export { startLicenseSweeper } from "./services/startLicenseSweeper.ts";
