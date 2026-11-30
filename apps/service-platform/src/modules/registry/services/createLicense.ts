import { createId, FundusError } from "@fundusstack/core";
import { assertTenantPermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import {
  applyQueuedRelationships,
  emitEvent,
  enqueueRelationshipWrite,
} from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { defaultPlanOf, findRegisteredProduct } from "../../../shared/products/index.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CreateLicenseInput } from "../interfaces/CreateLicenseInput.ts";
import type { License } from "../interfaces/License.ts";
import type { LicenseCreation } from "../interfaces/LicenseCreation.ts";
import { licenseEventData } from "../mappers/licenseEventData.ts";
import { toLicensedRelationship } from "../mappers/toLicensedRelationship.ts";
import { insertLicense } from "../repositories/insertLicense.ts";
import { unprocessableError } from "./unprocessableError.ts";

/** Attributes of a license only operators write. */
const OPERATOR_ATTRIBUTES = ["trialEndsAt", "endsAt", "limits"] as const;

/** Milliseconds of one day. */
const DAY_MS = 86_400_000;

/**
 * Acquires a product for the organization (ADR G-0012 §12.1): self-service,
 * effective at once. Starts a `trial` when the plan has trial days (a new
 * license never had one), else `active`; gives the tenant's principals the
 * product's permissions in SpiceDB and emits `license.trial_started` or
 * `license.activated`. Needs `platform.manage_licenses` (else `404`). An
 * unknown product or plan, or an attribute only operators write, is
 * `422`; a second license of the product is `409` `license_exists`.
 */
export async function createLicense(context: RequestContext, input: CreateLicenseInput): Promise<License> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_licenses" });
  const { attributes = {}, relationships } = input.document.data;
  for (const name of OPERATOR_ATTRIBUTES) {
    if (attributes[name] !== undefined) {
      throw unprocessableError(`${name} is written by operators only.`, `/data/attributes/${name}`);
    }
  }
  const linkage = relationships.product.data;
  const product = linkage?.type === "products" ? findRegisteredProduct(context, linkage.id) : undefined;
  if (product === undefined) {
    throw unprocessableError("The product does not exist.", "/data/relationships/product/data");
  }
  const plan =
    attributes.plan === undefined
      ? defaultPlanOf(product.config)
      : product.config.plans.find((candidate) => candidate.id === attributes.plan);
  if (plan === undefined) throw unprocessableError("The product has no such plan.", "/data/attributes/plan");
  const principal = context.principal;
  const trial = plan.trialDays !== null;
  const creation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<LicenseCreation> => {
      const license = await insertLicense(transaction, {
        id: createId("lic"),
        product: product.slug,
        plan: plan.id,
        status: trial ? "trial" : "active",
        source: "self_service",
        trialEndsAt: trial ? new Date(Date.now() + (plan.trialDays ?? 0) * DAY_MS) : null,
        endsAt: null,
        limits: null,
        hadTrial: trial,
        acquiredByType: principal?.type === "service_account" ? "service-accounts" : "users",
        acquiredById: principal?.id ?? null,
      });
      if (license === undefined) return { kind: "license_exists" };
      await enqueueRelationshipWrite(transaction, {
        updates: [
          { operation: "touch", relationship: toLicensedRelationship({ tenantId, product: product.slug }) },
        ],
      });
      await emitEvent(transaction, {
        type: trial ? "license.trial_started" : "license.activated",
        actor: principalActorOf(context),
        data: licenseEventData(license),
      });
      return { kind: "done", license };
    },
  });
  if (creation.kind !== "done") {
    throw new FundusError("license_exists", "The organization already has a license of this product.", {
      status: 409,
    });
  }
  await applyQueuedRelationships(context, { tenantId });
  return creation.license;
}
