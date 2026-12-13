/**
 * A host an operation can be served on: a tenant's origin (`tenantHost`)
 * or the operator address of the installation (`operatorHost`), as the
 * server variables of the API document name them.
 */
export type ServerVariable = "tenantHost" | "operatorHost";
