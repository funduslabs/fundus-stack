import { ok } from "@fundusstack/core";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { ensureTenantAuthority } from "./ensureTenantAuthority.ts";

/**
 * Outbox consumer of `platform.tenant.created`: creates the certificate
 * authority of the new tenant, so that its certificate is there before
 * the first customer service is registered. A tenant created before this
 * gets its authority at the first use.
 */
export const createAuthorityOfCreatedTenant: IEventConsumer = async (context, event) => {
  if (event.type !== "platform.tenant.created" || event.tenantId === undefined) return ok(undefined);
  const authority = await ensureTenantAuthority(context, event.tenantId);
  return authority.isOk ? ok(undefined) : authority;
};
