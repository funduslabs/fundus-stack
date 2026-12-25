import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import type { IMailBudget } from "../interfaces/IMailBudget.ts";
import type { ITenant } from "../interfaces/ITenant.ts";

/**
 * How many mails a day the people in a demo cause: in this one
 * (`rateLimits.demoMailsPerDay`) and in all demos together
 * (`rateLimits.allDemosMailsPerDay`). Their invitations and welcome mails
 * count, and their sign-in codes in known browsers. The codes of other
 * browsers have the limit of the installation, so no stranger uses these up.
 *
 * @param tenant - The tenant.
 * @returns The limits that are set; none for a tenant that is no demo.
 */
export function demoMailBudgetsOf(tenant: Pick<ITenant, "id" | "isDemo">): readonly IMailBudget[] {
  if (!tenant.isDemo) return [];
  const { demoMailsPerDay, allDemosMailsPerDay } = usePlatformConfig().rateLimits;
  return [
    ...(demoMailsPerDay === undefined
      ? []
      : [{ key: `fundus:mails:demo:${tenant.id}`, limit: demoMailsPerDay }]),
    ...(allDemosMailsPerDay === undefined
      ? []
      : [{ key: "fundus:mails:all-demos", limit: allDemosMailsPerDay }]),
  ];
}
