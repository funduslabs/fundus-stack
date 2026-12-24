import type { ITenant } from "../interfaces/ITenant.ts";
import { isExampleAddress } from "./isExampleAddress.ts";

/**
 * Whether an address is that of an invented person of a demo that a service
 * filled with example data (`POST /demo-tenants`): it is at a domain reserved
 * for examples. Nobody signs in as an invented person, neither while the demo
 * is being filled nor afterwards: every way to a session asks this and
 * answers as for an unknown address. A demo that an operator created was
 * never filled and has no invented people.
 *
 * @param tenant - The tenant of the address.
 * @param email - The mail address.
 * @returns Whether the address belongs to an invented person.
 */
export function isInventedPerson(tenant: ITenant, email: string): boolean {
  const wasFilled = tenant.phase !== "handed_over" || tenant.closedAt !== null;
  return wasFilled && isExampleAddress(email);
}
