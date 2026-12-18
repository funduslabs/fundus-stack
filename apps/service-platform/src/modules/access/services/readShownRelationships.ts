import { readRelationships, type StoredRelationship } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { isCustomerServiceSlug } from "../../../services/isCustomerServiceSlug.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ShownRelationshipsInput } from "../interfaces/ShownRelationshipsInput.ts";
import { customerResourcePrefixOf } from "./customerResourcePrefixOf.ts";
import { readMatchingRelationships } from "./readMatchingRelationships.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";

/**
 * Reads the relationships matching a filter that the authorisation API
 * shows (`readMatchingRelationships`): a caller limited to its namespaces
 * reads the resources of its customer service only below their prefix,
 * and the `tenant` links the platform keeps for them are left out.
 *
 * @param context - The request.
 * @param input - The filter, the freshness, the namespaces to read and the tenant.
 * @returns The relationships, or why SpiceDB failed (`spiceDbQuestionError`).
 */
export async function readShownRelationships(
  context: RequestContext,
  input: ShownRelationshipsInput,
): Promise<IResult<StoredRelationship[], RequestError>> {
  const { tenantId, ...matching } = input;
  const read = await readMatchingRelationships(context, matching);
  if (!read.isOk) return read;
  const { filter, consistency, namespaces } = matching;
  const slugs =
    namespaces === undefined || filter.resourceType !== undefined
      ? []
      : namespaces.filter(isCustomerServiceSlug);
  const ofCustomerServices = await Promise.all(
    slugs.map((slug) =>
      readRelationships(context, {
        filter: {
          ...filter,
          resourceType: "customer_resource",
          resourceIdPrefix: customerResourcePrefixOf({ tenantId, slug }),
        },
        ...(consistency === undefined ? {} : { consistency }),
      }),
    ),
  );
  const failed = ofCustomerServices.find((result) => !result.isOk);
  if (failed !== undefined && !failed.isOk) return err(spiceDbQuestionError(failed.error));
  return ok(
    [...read.value, ...ofCustomerServices.flatMap((result) => (result.isOk ? result.value : []))].filter(
      ({ resource, relation }) => !(resource.type === "customer_resource" && relation === "tenant"),
    ),
  );
}
