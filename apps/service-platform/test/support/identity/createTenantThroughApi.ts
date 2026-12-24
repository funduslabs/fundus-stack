import { callAsClient } from "../http/callAsClient.ts";
import type { HarnessTenantInput } from "../interfaces/HarnessTenantInput.ts";
import type { TenantFixture } from "../interfaces/TenantFixture.ts";
import type { TestEnvironment } from "../interfaces/TestEnvironment.ts";
import { testBaseHost } from "../testBaseHost.ts";
import { rememberTenantHost } from "../../stubs/testTenantIssuers.ts";
import { harnessOperatorClient } from "./harnessOperatorClient.ts";

/**
 * Creates a tenant as the harness operator through `POST /tenants`, which
 * also invites its owner.
 */
export async function createTenantThroughApi(
  environment: TestEnvironment,
  input: HarnessTenantInput,
): Promise<TenantFixture> {
  const created = (await callAsClient({
    environment,
    client: await harnessOperatorClient(environment),
    method: "POST",
    host: testBaseHost,
    path: "/api/platform/v1/tenants",
    body: {
      data: {
        type: "tenants",
        attributes: {
          name: input.alias,
          slug: input.slug,
          ...(input.host === undefined ? {} : { host: input.host }),
          ownerEmail: input.ownerEmail,
          ...(input.expiresAt === undefined ? {} : { isDemo: true, expiresAt: input.expiresAt }),
          settings: { security: { isMfaRequired: input.isMfaRequired } },
        },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string; readonly attributes: { readonly host: string } } };
  const { host } = created.data.attributes;
  rememberTenantHost(created.data.id, host);
  return { id: created.data.id, alias: input.alias, slug: input.slug, host };
}
