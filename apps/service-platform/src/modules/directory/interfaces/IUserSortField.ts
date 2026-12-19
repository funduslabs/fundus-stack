/**
 * A field users can be sorted by (`sort` of `GET /organization/users`),
 * plus the id that makes every order unique.
 */
export type IUserSortField = "displayName" | "email" | "createdAt" | "lastSignInAt" | "id";
