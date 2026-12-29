/**
 * @file Database test (policy 06 § 6.6) of a demo that is filled: rows the
 * API gives nobody, which the hand-over ends, and what the table refuses.
 */
import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { deepEqual, rejects } from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { Given, Then, When } from "@cucumber/cucumber";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { sendToInternalAddress } from "../../support/http/sendToInternalAddress.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { writeTestRelationships } from "../../support/spiceDb/writeTestRelationships.ts";
import { requireTenant } from "../../support/requireTenant.ts";

Given(
  "the database has a session, a consent, a grant with a token and a delegation of {string} in {string}",
  async function (this: PlatformWorld, person: string, alias: string) {
    const { id: tenantId } = requireTenant(this, alias);
    const userId = this.values.get(`${person}.id`) ?? "";
    const [sessionId, applicationId, grantId] = [createUuidV7(), createUuidV7(), createUuidV7()];
    await useDatabase(superuserUrl(this), async (sql) => {
      await sql`insert into platform.identity_session (tenant_id, id, token_hash, principal_type, subject_id, email, method, mfa, authenticated_at, last_active_at, expires_at) values (${tenantId}, ${sessionId}, ${sessionId}, 'user', ${userId}, 'ida@example.com', 'email_code', false, now(), now(), now() + interval '1 day')`;
      await sql`insert into platform.oauth_application (tenant_id, id, client_name, redirect_uris, grant_types, token_endpoint_auth_method) values (${tenantId}, ${applicationId}, 'App', '[]', '["authorization_code"]', 'none')`;
      await sql`insert into platform.oauth_consent (tenant_id, id, user_id, application_id, claims) values (${tenantId}, ${createUuidV7()}, ${userId}, ${applicationId}, '[]')`;
      await sql`insert into platform.oauth_grant (tenant_id, id, user_id, application_id, claims, authenticated_at, amr, session_id) values (${tenantId}, ${grantId}, ${userId}, ${applicationId}, '[]', now(), '[]', ${sessionId})`;
      await sql`insert into platform.oauth_token (tenant_id, id, token_hash, grant_id, kind, expires_at) values (${tenantId}, ${createUuidV7()}, ${grantId}, ${grantId}, 'refresh', now() + interval '1 day')`;
      await sql`insert into platform.identity_delegation (tenant_id, id, user_id, service, receivers, expires_at) values (${tenantId}, ${createUuidV7()}, ${userId}, 'notes', '["platform"]', now() + interval '1 day')`;
    });
  },
);

Given(
  "SpiceDB still has the relationship {string}",
  async function (this: PlatformWorld, relationship: string) {
    await writeTestRelationships(this.environment.spiceDb, {
      operation: "touch",
      relationships: [interpolate(relationship, this.values)],
    });
  },
);

Then(
  "the database has no open session, consent, grant, token or delegation in {string}",
  async function (this: PlatformWorld, alias: string) {
    const { id } = requireTenant(this, alias);
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) => sql`select
        (select count(*)::int from platform.identity_session where tenant_id = ${id} and revoked_at is null) as sessions,
        (select count(*)::int from platform.oauth_consent where tenant_id = ${id}) as consents,
        (select count(*)::int from platform.oauth_grant where tenant_id = ${id} and revoked_at is null) as grants,
        (select count(*)::int from platform.oauth_token where tenant_id = ${id} and revoked_at is null) as tokens,
        (select count(*)::int from platform.identity_delegation where tenant_id = ${id}) as delegations`,
    );
    deepEqual([...rows], [{ sessions: 0, consents: 0, grants: 0, tokens: 0, delegations: 0 }]);
  },
);

Given("the database says that {string} is no demo", async function (this: PlatformWorld, alias: string) {
  const { id } = requireTenant(this, alias);
  await useDatabase(superuserUrl(this), (sql) =>
    sql.begin(async (transaction) => {
      // The trigger that keeps the mark is off for this transaction only.
      await transaction`set local session_replication_role = replica`;
      await transaction`update platform.tenancy_tenant set is_demo = false, expires_at = null, closed_at = null, handed_over_at = null, people_count = null where id = ${id}`;
    }),
  );
});

Given(
  "the database says that {string} is a handed over demo again",
  async function (this: PlatformWorld, alias: string) {
    const { id } = requireTenant(this, alias);
    await useDatabase(superuserUrl(this), (sql) =>
      sql.begin(async (transaction) => {
        await transaction`set local session_replication_role = replica`;
        await transaction`update platform.tenancy_tenant set is_demo = true, expires_at = now() + interval '14 days', closed_at = now(), handed_over_at = now(), people_count = 1 where id = ${id}`;
      }),
    );
  },
);

When(
  "the filling of {string} ends while a service sends {word} {string} to the internal address",
  async function (this: PlatformWorld, alias: string, method: string, path: string) {
    const { id } = requireTenant(this, alias);
    const { headers, body } = this.pendingRequest;
    this.pendingRequest = { headers: {} };
    await useDatabase(superuserUrl(this), async (sql) => {
      let sent: Promise<unknown> = Promise.resolve();
      await sql.begin(async (transaction) => {
        await transaction`update platform.tenancy_tenant set phase = 'closing', closed_at = now() where id = ${id}`;
        // The request is authenticated in the phase before and then waits for this transaction.
        sent = sendToInternalAddress(this, {
          method,
          path,
          headers,
          ...(body === undefined ? {} : { body }),
        });
        await delay(1000);
      });
      await sent;
    });
  },
);

Then("the database has no open credential in {string}", async function (this: PlatformWorld, alias: string) {
  const { id } = requireTenant(this, alias);
  const rows = await useDatabase(
    superuserUrl(this),
    (sql) => sql`select id from platform.identity_service_account_credential where tenant_id = ${id}`,
  );
  deepEqual([...rows], []);
});

Then(
  "the database refuses to set {string} for tenant {string} with {string}",
  async function (this: PlatformWorld, change: string, alias: string, constraint: string) {
    const { id } = requireTenant(this, alias);
    await rejects(
      useDatabase(superuserUrl(this), (sql) =>
        sql.unsafe(`update platform.tenancy_tenant set ${change} where id = '${id}'`),
      ),
      { constraint_name: constraint },
    );
  },
);

Then(
  "the database refuses to insert a tenant that is no demo in the phase {string}",
  async function (this: PlatformWorld, phase: string) {
    const slug = `customer-${phase}-${this.scenarioId}`;
    await rejects(
      useDatabase(
        superuserUrl(this),
        (sql) =>
          sql`insert into platform.tenancy_tenant (id, slug, host, name, phase) values (${createUuidV7()}, ${slug}, ${slug}, ${slug}, ${phase})`,
      ),
      { constraint_name: "tenancy_tenant_demo_phase" },
    );
  },
);
