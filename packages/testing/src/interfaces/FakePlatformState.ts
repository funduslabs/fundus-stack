import type { IFundusManifest } from "@fundusstack/manifest";
import type { ISpiceDbContext } from "@fundusstack/authz";
import type { FakePrincipal } from "./FakePrincipal.ts";
import type { FakeSigner } from "./FakeSigner.ts";
import type { WriteQueue } from "./WriteQueue.ts";
import type { IdempotentWrite } from "./IdempotentWrite.ts";
import type { FakeTenant } from "./FakeTenant.ts";
import type { IssuedToken } from "./IssuedToken.ts";
import type { ReceivedPlatformEvent } from "./ReceivedPlatformEvent.ts";

/**
 * Everything the fake platform's handlers share.
 */
export interface FakePlatformState extends ISpiceDbContext {
  /** The product's validated manifest. */
  readonly manifest: IFundusManifest;
  /** The product's namespace. */
  readonly namespace: string;
  /** The product's client secret. */
  readonly clientSecret: string;
  /** The issuer of every token, `http://127.0.0.1:<port>/`. */
  issuer: string;
  /** Where the proxy forwards to. */
  productUrl: string | undefined;
  /** Signs and verifies the fake platform's JWTs. */
  readonly signer: FakeSigner;
  /** Organisations by tenant id. */
  readonly tenants: Map<string, FakeTenant>;
  /** Principals by id. */
  readonly principals: Map<string, FakePrincipal>;
  /** Proxy tokens. */
  readonly tokens: Map<string, IssuedToken>;
  /** Relationship writes by `Idempotency-Key`, scoped to tenant and caller. */
  readonly idempotentWrites: Map<string, IdempotentWrite>;
  /** Relationship writes, one after another. */
  readonly writeQueue: WriteQueue;
  /** Delivered events, oldest first. */
  readonly events: ReceivedPlatformEvent[];
}
