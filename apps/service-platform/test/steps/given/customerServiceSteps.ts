/**
 * @file `Given` steps for customer services, registered through the API, and
 * the manifest the platform holds of one.
 */
import { useDatabase } from "@fundusstack/testing";
import { Given } from "@cucumber/cucumber";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { registerCustomerServiceThroughApi } from "../../support/registry/registerCustomerServiceThroughApi.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { writeTestRelationships } from "../../support/spiceDb/writeTestRelationships.ts";

Given(
  "{string} registered the customer service {string} in {string} for the service account {string}",
  async function (
    this: PlatformWorld,
    creator: string,
    slug: string,
    tenant: string,
    serviceAccount: string,
  ) {
    await registerCustomerServiceThroughApi(this, { creator, tenant, slug, serviceAccount });
  },
);

/** A localized text with the same words in English and German. */
function words(text: string): { en: string; de: string } {
  return { en: text, de: text };
}

// Nothing fetches the manifest of a customer service yet (FUN-145), so the step does what storing one does: it keeps
// the manifest in the row of the service, where the platform reads the permissions it declares, and links the
// object of each permission to its tenant, which makes the tenant's owners hold it.
Given(
  "the customer service {string} of {string} declares the permissions {string}",
  async function (this: PlatformWorld, slug: string, tenant: string, names: string) {
    const tenantId = requireTenant(this, tenant).id;
    const manifest = {
      requiredPlatformVersion: "*",
      slug,
      name: words(slug),
      permissions: names.split(",").map((name) => ({
        name: name.trim(),
        title: words(`${slug} ${name.trim()}`),
        description: words(`Lets its holder ${name.trim()} in ${slug}.`),
      })),
    };
    const updated = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`update platform.registry_customer_service set manifest = ${sql.json(manifest)} where tenant_id = ${tenantId} and slug = ${slug} returning id`,
    );
    if (updated.length !== 1) throw new Error(`Tenant "${tenant}" has no customer service "${slug}".`);
    await writeTestRelationships(this.environment.spiceDb, {
      operation: "touch",
      relationships: manifest.permissions.map(
        ({ name }) => `customer_permission:${tenantId}/${slug}/${name}#tenant@tenant:${tenantId}`,
      ),
    });
  },
);
