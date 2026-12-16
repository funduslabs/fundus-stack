import type { Relationship } from "@fundusstack/authz";
import type { EventEnvelope } from "@fundusstack/core";
import type { FakeDeletionInput } from "./FakeDeletionInput.ts";
import type { SpiceDbEndpoint } from "../../interfaces/SpiceDbEndpoint.ts";
import type { FakeOrganization } from "./FakeOrganization.ts";
import type { FakePermissionGrant } from "./FakePermissionGrant.ts";
import type { FakePrincipal } from "./FakePrincipal.ts";
import type { FakePrincipalInput } from "./FakePrincipalInput.ts";
import type { ProductJwtInput } from "./ProductJwtInput.ts";
import type { ReceivedPlatformEvent } from "./ReceivedPlatformEvent.ts";
import type { AccessTokenInput } from "./AccessTokenInput.ts";

/**
 * A running fake platform: the platform as a product sees it (ADR G-0012
 * §4, §5, §6, §12.8), on 127.0.0.1, with one
 * product, test organisations and principals, and a real SpiceDB.
 */
export interface FakePlatform {
  /** Base URL (`http://127.0.0.1:<port>`): the product's `platformUrl`, and the issuer of every tenant is `<url>/`. */
  readonly url: string;
  /** Port on 127.0.0.1. */
  readonly port: number;
  /** The issuer of every token, `<url>/`. */
  readonly issuer: string;
  /** The product slug, the manifest's `id`. */
  readonly productSlug: string;
  /** The product's namespace in permissions, events and SpiceDB (`mcp_gateway`). */
  readonly namespace: string;
  /** The SpiceDB the authorisation API is backed by, for assertions. */
  readonly spiceDb: SpiceDbEndpoint;
  /** Sets where the proxy forwards `/api/<slug>/…` to. */
  readonly setProductUrl: (url: string) => void;
  /** Creates an organisation (tenant), with the product enabled or, by default, not enabled. */
  readonly addOrganization: (enabled?: boolean) => Promise<FakeOrganization>;
  /** Enables or disables the product for an organisation. */
  readonly setProductEnabled: (tenantId: string, enabled: boolean) => Promise<void>;
  /**
   * Starts the final deletion of an organisation, or of the product's data in
   * it, as the platform does: disables the product there, waits for its
   * confirmation and returns the event the platform delivers to the product.
   */
  readonly startDeletion: (input: FakeDeletionInput) => Promise<EventEnvelope>;
  /** The platform's part: removes the organisation, or forgets the deletion of the product's data. */
  readonly finishDeletion: (input: FakeDeletionInput) => void;
  /** When the product confirmed a deletion; `null` while awaited, `undefined` when none runs. */
  readonly deletionConfirmedAt: (input: FakeDeletionInput) => string | null | undefined;
  /** Whether the product is enabled for an organisation now. */
  readonly isProductEnabled: (tenantId: string) => boolean;
  /** Creates a user or service account of an organisation, with a token for the proxy. */
  readonly addPrincipal: (input: FakePrincipalInput) => Promise<FakePrincipal>;
  /** Gives a principal a tenant-wide permission (`<slug>.<name>`), directly. */
  readonly grantPermission: (input: FakePermissionGrant) => Promise<void>;
  /** Issues another proxy token of a principal, optionally for an application acting as it (`act`). */
  readonly issueAccessToken: (input: AccessTokenInput) => string;
  /** Writes relationships into SpiceDB (`touch`), e.g. product resources a scenario starts with. */
  readonly writeRelationships: (relationships: readonly Relationship[]) => Promise<void>;
  /** The path the product receives for a path below `/api/<slug>`: the product URL's path before it. */
  readonly productPathOf: (path: string) => string;
  /** Mints a product JWT as the proxy does (ADR G-0012 §4), e.g. to call the product directly. */
  readonly mintProductJwt: (input: ProductJwtInput) => Promise<string>;
  /** The events the product delivered with `POST /events`, oldest first. */
  readonly receivedEvents: () => readonly ReceivedPlatformEvent[];
  /** Forgets organisations, principals, tokens and events and deletes every relationship. */
  readonly reset: () => Promise<void>;
  /** Stops the server and, if it started it, the SpiceDB container. */
  readonly stop: () => Promise<void>;
}
