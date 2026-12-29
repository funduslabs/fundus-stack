import type { IHostNavigationCount } from "../interfaces/IHostNavigationCount.ts";
import type { INavigationCountSource } from "../interfaces/INavigationCountSource.ts";

/**
 * What the sidebar counts: active users, every team, active service
 * accounts, every role and the products enabled for the organization. Roles
 * and products are few enough to count on one page.
 */
export const NAVIGATION_COUNTS = {
  users: {
    key: ["users", "total"],
    path: "/api/platform/v1/organization/users?filter[status]=active&page[size]=1&page[total]=true",
  },
  teams: {
    key: ["teams", "total"],
    path: "/api/platform/v1/organization/teams?page[size]=1&page[total]=true",
  },
  serviceAccounts: {
    key: ["serviceAccounts", "list", "total"],
    path: "/api/platform/v1/organization/service-accounts?filter[status]=active&page[size]=1&page[total]=true",
  },
  roles: {
    key: ["roles", "total"],
    path: "/api/platform/v1/organization/roles?fields[roles]=name&page[size]=200",
  },
  products: {
    key: ["products", "total"],
    path: "/api/platform/v1/organization/products?filter[isEnabled]=true&page[size]=200",
  },
} as const satisfies Record<IHostNavigationCount, INavigationCountSource>;
