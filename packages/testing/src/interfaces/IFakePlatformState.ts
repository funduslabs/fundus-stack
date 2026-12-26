import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";
import type { ISpiceDbContext } from "@fundusstack/server-sdk/spicedb";
import type { IFakePrincipal } from "./IFakePrincipal.ts";
import type { IFakeSigner } from "./IFakeSigner.ts";
import type { IWriteQueue } from "./IWriteQueue.ts";
import type { IIdempotentWrite } from "./IIdempotentWrite.ts";
import type { IFakeTenant } from "./IFakeTenant.ts";
import type { IIssuedToken } from "./IIssuedToken.ts";
import type { IReceivedPlatformEvent } from "./IReceivedPlatformEvent.ts";
import type { IFakeServiceAccount } from "./IFakeServiceAccount.ts";
import type { ICertificateAuthority } from "@fundusstack/server-sdk/mtls";

/**
 * Everything the fake platform's handlers share.
 */
export interface IFakePlatformState extends ISpiceDbContext {
  /** The product's validated manifest. */
  readonly manifest: IFundusManifest;
  /** The product's namespace. */
  readonly namespace: string;
  /** The product's client secret. */
  readonly clientSecret: string;
  /** The issuer of every token, `http://127.0.0.1:<port>/`. */
  readonly issuer: string;
  /** Where the proxy forwards to, as last set. */
  readonly productUrl: () => string | undefined;
  /** Signs and verifies the fake platform's JWTs. */
  readonly signer: IFakeSigner;
  /** Organisations by tenant id. */
  readonly tenants: Map<string, IFakeTenant>;
  /** Principals by id. */
  readonly principals: Map<string, IFakePrincipal>;
  /** Proxy tokens. */
  readonly tokens: Map<string, IIssuedToken>;
  /** Relationship writes by `Idempotency-Key`, scoped to tenant and caller. */
  readonly idempotentWrites: Map<string, IIdempotentWrite>;
  /** Relationship writes, one after another. */
  readonly writeQueue: IWriteQueue;
  /** Delivered events by tenant and `Idempotency-Key` (`receivedEventKeyOf`), oldest first. */
  readonly events: Map<string, IReceivedPlatformEvent>;
  /** Service accounts created through the API, by id. */
  readonly serviceAccounts: Map<string, IFakeServiceAccount>;
  /** The certificate authority of each organisation, created at its first read. */
  readonly certificateAuthorities: Map<string, Promise<ICertificateAuthority>>;
}
