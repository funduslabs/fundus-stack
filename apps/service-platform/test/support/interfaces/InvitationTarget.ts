import type { TenantFixture } from "./TenantFixture.ts";

/**
 * An address a test invites to an organization of the scenario.
 */
export interface InvitationTarget {
  /** The organization. */
  readonly tenant: TenantFixture;
  /** The invited address. */
  readonly email: string;
  /** Built-in roles of a seeded invitation; none for an invitation through the API. */
  readonly roles?: readonly string[];
}
