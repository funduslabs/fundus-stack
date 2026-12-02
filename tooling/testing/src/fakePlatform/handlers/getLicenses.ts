import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { effectiveLicenseStatus } from "../mappers/effectiveLicenseStatus.ts";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `GET /api/platform/v1/organization/licenses` (ADR G-0012 §12.8): the
 * license of the product in the caller's organisation, if it has one and
 * matches `filter[product]` and `filter[status]` (comma-separated).
 */
export async function getLicenses(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  const { state } = input;
  const product = input.url.searchParams.get("filter[product]");
  const status = input.url.searchParams.get("filter[status]");
  const license = state.tenants.get(caller.tenantId)?.license;
  const listed =
    license === undefined ||
    (product !== null && !listOf(product).includes(state.manifest.id)) ||
    (status !== null && !listOf(status).includes(effectiveLicenseStatus(license)))
      ? []
      : [license];
  sendJson(input.response, {
    status: 200,
    body: {
      data: listed.map((item) => toLicenseResource(item, state.manifest.id)),
      links: { self: `${input.url.pathname}${input.url.search}`, next: null },
    },
  });
}

/** The trimmed values of a comma-separated filter. */
function listOf(filter: string): string[] {
  return filter.split(",").map((value) => value.trim());
}
