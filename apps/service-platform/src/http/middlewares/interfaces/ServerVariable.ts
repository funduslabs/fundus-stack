/**
 * A host an operation can be served on: a tenant's origin (`tenantHost`)
 * or the base host of the installation (`baseHost`), as the server
 * variables of the API document name them.
 */
export type ServerVariable = "tenantHost" | "baseHost";
