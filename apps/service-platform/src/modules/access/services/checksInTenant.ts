import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { SHARED_DEFINITIONS } from "../constants/SHARED_DEFINITIONS.ts";
import type { IChecksInTenantArgs } from "../interfaces/IChecksInTenantArgs.ts";
import { servicesEnabledInTenant } from "./servicesEnabledInTenant.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";

/**
 * Which checks the request's tenant may get an answer to: those whose
 * subject belongs to it (`subjectsInTenant`), and those about a service of
 * the installation that it has enabled (`servicesEnabledInTenant`) on a
 * resource that belongs to it. Without the second condition a service
 * enabled in two tenants would be allowed in one what it holds in the
 * other. A check without a subject is none of them.
 *
 * @param context - The request.
 * @param input - The subject and the resource of each check and the freshness of the reads.
 * @returns Whether each check may be answered, in order, or why SpiceDB failed (`spiceDbQuestionError`).
 */
export async function checksInTenant(
  context: IRequestContext,
  input: IChecksInTenantArgs,
): Promise<IResult<boolean[], IRequestError>> {
  const { consistency } = input;
  const asked = input.subjects.flatMap((subject, index) => {
    const resource = input.resources[index];
    return subject === undefined || resource === undefined ? [] : [{ index, subject, resource }];
  });
  const members = await subjectsInTenant(context, {
    subjects: asked.map(({ subject }) => subject),
    consistency,
  });
  if (!members.isOk) return members;
  const others = asked.filter((_check, position) => members.value[position] !== true);
  const services = await servicesEnabledInTenant(context, {
    subjects: others.map(({ subject }) => subject),
    consistency,
  });
  if (!services.isOk) return services;
  const ofServices = others.filter(
    ({ resource }, position) => services.value[position] === true && mayHaveTenant(resource),
  );
  const resources = await subjectsInTenant(context, {
    subjects: ofServices.map(({ resource }) => resource),
    consistency,
  });
  if (!resources.isOk) return resources;
  const answered = new Set([
    ...asked.filter((_check, position) => members.value[position] === true).map(({ index }) => index),
    ...ofServices.filter((_check, position) => resources.value[position] === true).map(({ index }) => index),
  ]);
  return ok(input.subjects.map((_subject, index) => answered.has(index)));
}

/** Whether a resource can belong to a tenant: the tenant itself, or an object of a definition with a `tenant`. */
function mayHaveTenant(resource: IObjectReference): boolean {
  return resource.type === "tenant" || !SHARED_DEFINITIONS.includes(resource.type);
}
