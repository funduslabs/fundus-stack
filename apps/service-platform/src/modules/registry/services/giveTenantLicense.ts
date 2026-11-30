import { createId, FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import {
  applyQueuedRelationships,
  emitEvent,
  enqueueRelationshipWrite,
} from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { defaultPlanOf, findRegisteredProduct } from "../../../shared/products/index.ts";
import type { GiveTenantLicenseInput } from "../interfaces/GiveTenantLicenseInput.ts";
import type { License } from "../interfaces/License.ts";
import type { LicenseCreation } from "../interfaces/LicenseCreation.ts";
import { licenseEventData } from "../mappers/licenseEventData.ts";
import { pastDateOf } from "../mappers/pastDateOf.ts";
import { toLicensedRelationship } from "../mappers/toLicensedRelationship.ts";
import { insertLicense } from "../repositories/insertLicense.ts";
import { unprocessableError } from "./unprocessableError.ts";

/**
 * Gives a tenant a license as an operator (ADR G-0012 §12.9, `source:
 * operator`): a `trial` until `trialEndsAt` when one is given, else
 * `active`, optionally for a fixed term (`endsAt`) and with overridden
 * `limits`. Gives the tenant's principals the product's permissions in
 * SpiceDB and emits `license.trial_started` or `license.activated`. An
 * unknown product or plan, or a date that does not lie in the future, is
 * `422`; a second license of the product is `409` `license_exists`. The
 * caller checked that the tenant exists.
 */
export async function giveTenantLicense(
  context: RequestContext,
  input: GiveTenantLicenseInput,
): Promise<License> {
  const { tenantId } = input;
  const { attributes = {}, relationships } = input.document.data;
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
  const past = pastDateOf({ dates: attributes, now: new Date() });
  if (past !== undefined)
    throw unprocessableError(`${past} must lie in the future.`, `/data/attributes/${past}`);
  const trialEndsAt = typeof attributes.trialEndsAt === "string" ? new Date(attributes.trialEndsAt) : null;
  const creation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<LicenseCreation> => {
      const license = await insertLicense(transaction, {
        id: createId("lic"),
        product: product.slug,
        plan: plan.id,
        status: trialEndsAt === null ? "active" : "trial",
        source: "operator",
        trialEndsAt,
        endsAt: typeof attributes.endsAt === "string" ? new Date(attributes.endsAt) : null,
        limits: attributes.limits ?? null,
        hadTrial: trialEndsAt !== null,
        acquiredByType: null,
        acquiredById: null,
      });
      if (license === undefined) return { kind: "license_exists" };
      await enqueueRelationshipWrite(transaction, {
        updates: [
          { operation: "touch", relationship: toLicensedRelationship({ tenantId, product: product.slug }) },
        ],
      });
      await emitEvent(transaction, {
        type: trialEndsAt === null ? "license.activated" : "license.trial_started",
        actor: principalActorOf(context),
        data: licenseEventData(license),
      });
      return { kind: "done", license };
    },
  });
  if (creation.kind !== "done") {
    throw new FundusError("license_exists", "The tenant already has a license of this product.", {
      status: 409,
    });
  }
  await applyQueuedRelationships(context, { tenantId });
  return creation.license;
}
