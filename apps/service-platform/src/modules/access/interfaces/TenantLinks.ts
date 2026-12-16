import type { StoredRelationship } from "@fundusstack/authz";

/** What SpiceDB says belongs to a tenant. */
export interface TenantLinks {
  /** The relationships `…#tenant@tenant:<t>`. */
  readonly links: readonly StoredRelationship[];
  /** `type:id` of the objects that are the tenant's alone, the tenant itself among them. */
  readonly owned: ReadonlySet<string>;
  /** `type:id` of the objects whose relation `tenant` names another tenant. */
  readonly foreign: ReadonlySet<string>;
}
