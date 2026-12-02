import type { StartedTestContainer } from "testcontainers";
import type { FakePlatform, PostgresEndpoint } from "../../../src/index.ts";
import type { SampleProduct } from "../../sampleProduct/interfaces/SampleProduct.ts";

/**
 * What the package's features run against.
 */
export interface SampleEnvironment {
  /** PostgreSQL with the sample product's database. */
  readonly postgres: PostgresEndpoint;
  /** Its container. */
  readonly postgresContainer: StartedTestContainer;
  /** The fake platform. */
  readonly fakePlatform: FakePlatform;
  /** The sample product. */
  readonly product: SampleProduct;
}
