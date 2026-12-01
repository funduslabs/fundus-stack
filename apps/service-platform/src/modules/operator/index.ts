/**
 * @file Public API of the operator module: operator operations that span
 * modules (a tenant's licenses, the break-glass reset of a tenant owner's
 * access). Tenants themselves belong to the tenancy module.
 */
export { createTenantLicenseHandler } from "./handlers/createTenantLicenseHandler.ts";
export { getTenantLicenseHandler } from "./handlers/getTenantLicenseHandler.ts";
export { listTenantLicensesHandler } from "./handlers/listTenantLicensesHandler.ts";
export { resetTenantOwnerAccessHandler } from "./handlers/resetTenantOwnerAccessHandler.ts";
export { updateTenantLicenseHandler } from "./handlers/updateTenantLicenseHandler.ts";
