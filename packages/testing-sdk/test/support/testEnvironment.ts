import type { IFakePlatform } from "@fundusstack/testing-sdk/fakes";
import type { IPostgresEndpoint } from "@fundusstack/testing-sdk/environment";
import type { SampleProduct } from "../sampleProduct/interfaces/SampleProduct.ts";
import type { SampleEnvironment } from "./interfaces/SampleEnvironment.ts";

/** The environment of the run, set in `BeforeAll`. */
let current: SampleEnvironment | undefined;

/**
 * The environment of the run: PostgreSQL, the fake platform and the
 * sample product.
 */
export const testEnvironment = {
  /** Sets it once everything runs. */
  set: (environment: SampleEnvironment): void => {
    current = environment;
  },
  /** The fake platform; fails before `BeforeAll`. */
  requireFakePlatform: (): IFakePlatform => testEnvironment.require().fakePlatform,
  /** The sample product; fails before `BeforeAll`. */
  requireProduct: (): SampleProduct => testEnvironment.require().product,
  /** PostgreSQL; fails before `BeforeAll`. */
  requirePostgres: (): IPostgresEndpoint => testEnvironment.require().postgres,
  /** The whole environment; fails before `BeforeAll`. */
  require: (): SampleEnvironment => {
    if (current === undefined) throw new Error("The test environment is not running.");
    return current;
  },
  /** Stops everything. */
  stop: async (): Promise<void> => {
    await current?.product.stop();
    await current?.fakePlatform.stop();
    await current?.postgresContainer.stop();
    current = undefined;
  },
};
