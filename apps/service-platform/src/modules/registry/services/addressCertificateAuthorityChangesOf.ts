import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";
import type { IAddressCertificateAuthorityUpdatePlan } from "../interfaces/IAddressCertificateAuthorityUpdatePlan.ts";
import type { IAddressCertificateAuthoritiesUpdateDocument } from "../interfaces/IAddressCertificateAuthoritiesUpdateDocument.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes; a value equal to the stored one changes nothing.
 *
 * @param current - The entry as stored.
 * @param data - The `data` of the update document; it may carry no attributes.
 * @returns The columns to set and the names of the attributes that change.
 */
export function addressCertificateAuthorityChangesOf(
  current: IAddressCertificateAuthority,
  data: IAddressCertificateAuthoritiesUpdateDocument["data"],
): IAddressCertificateAuthorityUpdatePlan {
  const certificateAuthority = data.attributes?.certificateAuthority;
  if (certificateAuthority === undefined || certificateAuthority === current.certificateAuthority) {
    return { changes: {}, changed: [] };
  }
  return { changes: { certificateAuthority }, changed: ["certificateAuthority"] };
}
