import type { ActiveUsersCounter } from "../interfaces/ActiveUsersCounter.ts";
import type { TenantProductView } from "../interfaces/TenantProductView.ts";

/**
 * The views with the number of active users who hold `<slug>.use` for
 * every product that is enabled (`countActiveUsers`); the others stay as
 * they are.
 */
export function withActiveUsers(input: {
  readonly tenantId: string;
  readonly views: readonly TenantProductView[];
  readonly countActiveUsers: ActiveUsersCounter;
}): Promise<TenantProductView[]> {
  return Promise.all(
    input.views.map(async (view) =>
      view.enabledAt === undefined
        ? view
        : {
            ...view,
            activeUsers: await input.countActiveUsers({
              tenantId: input.tenantId,
              product: view.product.slug,
            }),
          },
    ),
  );
}
