import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { License } from "../interfaces/License.ts";
import type { LicenseView } from "../interfaces/LicenseView.ts";
import { licenseSeatsOf } from "./licenseSeatsOf.ts";

/**
 * Adds the seats in use to licenses, for their resources.
 */
export function viewLicenses(context: RequestContext, licenses: readonly License[]): Promise<LicenseView[]> {
  return Promise.all(
    licenses.map(async (license) => ({ license, seats: await licenseSeatsOf(context, license) })),
  );
}
