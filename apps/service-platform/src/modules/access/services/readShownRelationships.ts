import { readRelationships, type IRelationship } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { isCustomerServiceSlug } from "../../../services/isCustomerServiceSlug.ts";
import type { IReadShownRelationshipsArgs } from "../interfaces/IReadShownRelationshipsArgs.ts";
import { customerResourcePrefixOf } from "./customerResourcePrefixOf.ts";
import { readMatchingRelationships } from "./readMatchingRelationships.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Reads the relationships matching a filter that the authorisation API
 * shows (`readMatchingRelationships`): a caller limited to its namespaces
 * reads the resources of its customer service only below their prefix,
 * and the `tenant` links the platform keeps for them are left out.
 *
 * @param input - The filter, the freshness, the namespaces to read and the tenant.
 * @returns The relationships, or why SpiceDB failed (`spiceDbQuestionError`).
 */
export async function readShownRelationships(
  input: IReadShownRelationshipsArgs,
): Promise<IResult<IRelationship[], IRequestError>> {
  const { tenantId, ...matching } = input;
  const read = await readMatchingRelationships(matching);
  if (!read.isOk) return read;
  const { filter, consistency, namespaces } = matching;
  const slugs =
    namespaces === undefined || filter.resourceType !== undefined
      ? []
      : namespaces.filter(isCustomerServiceSlug);
  const ofCustomerServices = await Promise.all(
    slugs.map((slug) =>
      readRelationships(useSpiceDb(), {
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
