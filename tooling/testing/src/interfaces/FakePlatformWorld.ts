import type { FakeOrganization } from "../fakePlatform/interfaces/FakeOrganization.ts";
import type { FakePlatform } from "../fakePlatform/interfaces/FakePlatform.ts";
import type { FakePrincipal } from "../fakePlatform/interfaces/FakePrincipal.ts";
import type { ExchangeWorld } from "./ExchangeWorld.ts";

/**
 * The part of a product's Cucumber world the fake platform steps use. The
 * steps also remember every organisation and principal under its name in
 * `values`, so `{acme}` and `{alice}` stand for their ids.
 */
export interface FakePlatformWorld extends ExchangeWorld {
  /** The fake platform of the run. */
  readonly fakePlatform: FakePlatform;
  /** The organisations of the scenario by name. */
  readonly organizations: Map<string, FakeOrganization>;
  /** The users and service accounts of the scenario by name. */
  readonly principals: Map<string, FakePrincipal>;
}
