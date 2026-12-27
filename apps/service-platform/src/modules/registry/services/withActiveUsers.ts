import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IActiveUsersCounter } from "../interfaces/IActiveUsersCounter.ts";
import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";

/**
 * The views with the number of active users who hold `<slug>.use` for
 * every product that is enabled (`countActiveUsers`); the others stay as
 * they are. An enabled product without a manifest that ever fitted has no
 * permission in the SpiceDB schema, so nobody holds `<slug>.use`: `0`.
 *
 * @param input - The tenant, the views and the counter.
 * @returns The views, or why a number could not be counted.
 */
export async function withActiveUsers(input: {
  readonly tenantId: string;
  readonly views: readonly ITenantProductView[];
  readonly countActiveUsers: IActiveUsersCounter;
}): Promise<IResult<ITenantProductView[], IRequestError>> {
  const counted = await Promise.all(
    input.views.map(async (view): Promise<IResult<ITenantProductView, IRequestError>> => {
      if (view.enabledAt === undefined) return ok(view);
      if (view.product.manifest === undefined) return ok({ ...view, activeUsers: 0 });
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
