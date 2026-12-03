import type { Relationship } from "@funduslabs/authz";
import type { SpiceDbEndpoint } from "../../interfaces/SpiceDbEndpoint.ts";
import type { FakeLicenseStatus } from "./FakeLicenseStatus.ts";
import type { FakeLicenseSummary } from "./FakeLicenseSummary.ts";
import type { FakeOrganization } from "./FakeOrganization.ts";
import type { FakePermissionGrant } from "./FakePermissionGrant.ts";
import type { FakePrincipal } from "./FakePrincipal.ts";
import type { FakePrincipalInput } from "./FakePrincipalInput.ts";
import type { ProductJwtInput } from "./ProductJwtInput.ts";
import type { ReceivedPlatformEvent } from "./ReceivedPlatformEvent.ts";
import type { AccessTokenInput } from "./AccessTokenInput.ts";

/**
 * A running fake platform: the platform as a product sees it (ADR G-0012
 * §4, §5, §6, §12.8), in `single` tenancy mode on 127.0.0.1, with one
 * product, test organisations and principals, and a real SpiceDB.
 */
export interface FakePlatform {
  /** Base URL (`http://127.0.0.1:<port>`): the product's `platformUrl` and `issuers.baseUrl` (mode `single`). */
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
  /** Creates an organisation (tenant), with a license of the product in the given status or none. */
  readonly addOrganization: (license?: FakeLicenseStatus) => Promise<FakeOrganization>;
  /** Changes the status of an organisation's license, creating it if needed. */
  readonly setLicenseStatus: (tenantId: string, status: FakeLicenseStatus) => Promise<void>;
  /** An organisation's license of the product as the platform reports it now, or `undefined` without one. */
  readonly licenseOf: (tenantId: string) => FakeLicenseSummary | undefined;
  /** Creates a user or service account of an organisation, with a token for the proxy. */
  readonly addPrincipal: (input: FakePrincipalInput) => Promise<FakePrincipal>;
  /** Gives a principal a tenant-wide permission (`<namespace>.<name>`), directly. */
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
