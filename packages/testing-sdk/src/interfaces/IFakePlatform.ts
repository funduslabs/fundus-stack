import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { IDeletionEventOfArgs } from "./IDeletionEventOfArgs.ts";
import type { ISpiceDbEndpoint } from "./ISpiceDbEndpoint.ts";
import type { IFakeOrganization } from "./IFakeOrganization.ts";
import type { IFakePermissionGrant } from "./IFakePermissionGrant.ts";
import type { IFakePrincipal } from "./IFakePrincipal.ts";
import type { IAddPrincipalArgs } from "./IAddPrincipalArgs.ts";
import type { ISetDemoModeArgs } from "./ISetDemoModeArgs.ts";
import type { IMintProductJwtArgs } from "./IMintProductJwtArgs.ts";
import type { IReceivedPlatformEvent } from "./IReceivedPlatformEvent.ts";
import type { IIssueAccessTokenArgs } from "./IIssueAccessTokenArgs.ts";
import type { IFakeServiceAccount } from "./IFakeServiceAccount.ts";
import type { ICertificateAuthority } from "@fundusstack/server-sdk/mtls";

/**
 * A running fake platform: the platform as a product sees it, on 127.0.0.1, with one
 * product, test organisations and principals, and a real SpiceDB.
 */
export interface IFakePlatform {
  /** Base URL (`http://127.0.0.1:<port>`): the product's `platformUrl`, and the issuer of every tenant is `<url>/`. */
  readonly url: string;
  /** Port on 127.0.0.1. */
  readonly port: number;
  /** The issuer of every token, `<url>/`. */
  readonly issuer: string;
  /** The product slug, the manifest's `id`. */
  readonly productSlug: string;
  /** The product's namespace in permissions, events and SpiceDB (`gateway`). */
  readonly namespace: string;
  /** The SpiceDB the authorisation API is backed by, for assertions. */
  readonly spiceDb: ISpiceDbEndpoint;
  /** Sets where the proxy forwards `/api/<slug>/…` to. */
  readonly setProductUrl: (url: string) => void;
  /** Creates an organisation (tenant), with the product enabled or, by default, not enabled. */
  readonly addOrganization: (isEnabled?: boolean) => Promise<IFakeOrganization>;
  /** Enables or disables the product for an organisation. */
  readonly setProductEnabled: (tenantId: string, isEnabled: boolean) => Promise<void>;
  /**
   * Makes an organisation a demo, in which the features of `demoFeatures` are
   * off, or lets the platform fail to say whether it is one. For a demo it
   * says when it was handed over and how many people it has had only when the
   * input names them. A new organisation is no demo.
   */
  readonly setDemoMode: (input: ISetDemoModeArgs) => void;
  /**
   * Starts the final deletion of an organisation, or of the product's data in
   * it, as the platform does: disables the product there, waits for its
   * confirmation and returns the event the platform delivers to the product.
   */
  readonly startDeletion: (input: IDeletionEventOfArgs) => Promise<IEventEnvelope>;
  /** The platform's part: removes the organisation, or forgets the deletion of the product's data. */
  readonly finishDeletion: (input: IDeletionEventOfArgs) => void;
  /** When the product confirmed a deletion; `null` while awaited, `undefined` when none runs. */
  readonly deletionConfirmedAt: (input: IDeletionEventOfArgs) => string | null | undefined;
  /** Whether the product is enabled for an organisation now. */
  readonly isProductEnabled: (tenantId: string) => boolean;
  /** Creates a user or service account of an organisation, with a token for the proxy. */
  readonly addPrincipal: (input: IAddPrincipalArgs) => Promise<IFakePrincipal>;
  /** Gives a principal a tenant-wide permission (`<slug>.<name>`), directly. */
  readonly grantPermission: (input: IFakePermissionGrant) => Promise<void>;
  /** Issues another proxy token of a principal, optionally for an application acting as it (`act`). */
  readonly issueAccessToken: (input: IIssueAccessTokenArgs) => string;
  /** Writes relationships into SpiceDB (`touch`), e.g. product resources a scenario starts with. */
  readonly writeRelationships: (relationships: readonly IRelationship[]) => Promise<void>;
  /** The path the product receives for a path below `/api/<slug>`: the product URL's path before it. */
  readonly productPathOf: (path: string) => string;
  /** Mints a product JWT as the proxy does, e.g. to call the product directly. */
  readonly mintProductJwt: (input: IMintProductJwtArgs) => Promise<string>;
  /** The events the product delivered with `POST /events`, oldest first. */
  readonly receivedEvents: () => readonly IReceivedPlatformEvent[];
  /** The service accounts the product created through the API in an organisation, oldest first. */
  readonly serviceAccountsOf: (tenantId: string) => readonly IFakeServiceAccount[];
  /** The certificate authority of an organisation, with its key, e.g. to issue the proxy's client certificate. */
  readonly certificateAuthorityOf: (tenantId: string) => Promise<ICertificateAuthority>;
  /** Forgets organisations, principals, tokens and events and deletes every relationship. */
  readonly reset: () => Promise<void>;
  /** Stops the server and, if it started it, the SpiceDB container. */
  readonly stop: () => Promise<void>;
}
