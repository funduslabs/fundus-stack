import type { IFakeOrganization } from "./IFakeOrganization.ts";
import type { IFakePlatform } from "./IFakePlatform.ts";
import type { IFakePrincipal } from "./IFakePrincipal.ts";
import type { IExchangeWorld } from "./IExchangeWorld.ts";

/**
 * The part of a product's Cucumber world the fake platform steps use. The
 * steps also remember every organisation and principal under its name in
 * `values`, so `{acme}` and `{alice}` stand for their ids.
 */
export interface IFakePlatformWorld extends IExchangeWorld {
  /** The fake platform of the run. */
  readonly fakePlatform: IFakePlatform;
  /** The organisations of the scenario by name. */
  readonly organizations: Map<string, IFakeOrganization>;
  /** The users and service accounts of the scenario by name. */
  readonly principals: Map<string, IFakePrincipal>;
}
