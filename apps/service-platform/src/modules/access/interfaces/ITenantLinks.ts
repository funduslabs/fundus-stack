import type { IRelationship } from "@fundusstack/server-sdk/spicedb";

/** What SpiceDB says belongs to a tenant. */
export interface ITenantLinks {
  /** The relationships `…#tenant@tenant:<t>`. */
  readonly links: readonly IRelationship[];
  /** `type:id` of the objects that are the tenant's alone, the tenant itself among them. */
  readonly owned: ReadonlySet<string>;
  /** `type:id` of the objects whose relation `tenant` names another tenant. */
  readonly foreign: ReadonlySet<string>;
}
