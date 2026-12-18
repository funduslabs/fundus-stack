import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ActiveUsersCounter } from "../interfaces/ActiveUsersCounter.ts";
import type { TenantProductView } from "../interfaces/TenantProductView.ts";

/**
 * The views with the number of active users who hold `<slug>.use` for
 * every product that is enabled (`countActiveUsers`); the others stay as
 * they are.
 *
 * @param input - The tenant, the views and the counter.
 * @returns The views, or why a number could not be counted.
 */
export async function withActiveUsers(input: {
  readonly tenantId: string;
  readonly views: readonly TenantProductView[];
  readonly countActiveUsers: ActiveUsersCounter;
}): Promise<IResult<TenantProductView[], IRequestError>> {
  const counted = await Promise.all(
    input.views.map(async (view): Promise<IResult<TenantProductView, IRequestError>> => {
      if (view.enabledAt === undefined) return ok(view);
      const activeUsers = await input.countActiveUsers({
        tenantId: input.tenantId,
        product: view.product.slug,
      });
      return activeUsers.isOk ? ok({ ...view, activeUsers: activeUsers.value }) : activeUsers;
    }),
  );
  const failed = counted.find((result) => !result.isOk);
  if (failed !== undefined && !failed.isOk) return failed;
  return ok(counted.flatMap((result) => (result.isOk ? [result.value] : [])));
}
