/**
 * A field tenants can be sorted by (`sort` of `GET /tenants`), plus the id
 * that makes every order unique.
 */
export type ITenantSortField = "name" | "createdAt" | "id";
