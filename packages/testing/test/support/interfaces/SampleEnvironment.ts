import type { StartedTestContainer } from "testcontainers";
import type { IFakePlatform, IPostgresEndpoint } from "@fundusstack/testing";
import type { SampleProduct } from "../../sampleProduct/interfaces/SampleProduct.ts";

/**
 * What the package's features run against.
 */
export interface SampleEnvironment {
  /** PostgreSQL with the sample product's database. */
  readonly postgres: IPostgresEndpoint;
  /** Its container. */
  readonly postgresContainer: StartedTestContainer;
  /** The fake platform. */
  readonly fakePlatform: IFakePlatform;
  /** The sample product. */
  readonly product: SampleProduct;
}
