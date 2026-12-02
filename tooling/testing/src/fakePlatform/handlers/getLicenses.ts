import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `GET /api/platform/v1/organization/licenses` (ADR G-0012 §12.8): the
 * license of the product in the caller's organisation, if it has one;
 * `filter[product]` naming another product lists nothing.
 */
export async function getLicenses(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  const { state } = input;
  const product = input.url.searchParams.get("filter[product]");
  const license = state.tenants.get(caller.tenantId)?.license;
  const listed =
    license === undefined || (product !== null && !product.split(",").includes(state.manifest.id))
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
