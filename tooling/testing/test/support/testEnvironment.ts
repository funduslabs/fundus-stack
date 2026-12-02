import type { FakePlatform } from "../../src/index.ts";
import type { SampleProduct } from "../sampleProduct/interfaces/SampleProduct.ts";

/** The fake platform and sample product of the run, set in `BeforeAll`. */
let current: { fakePlatform: FakePlatform; product: SampleProduct } | undefined;

/**
 * The environment of the run: the fake platform and the sample product.
 */
export const testEnvironment = {
  /** Sets it once both run. */
  set: (environment: { fakePlatform: FakePlatform; product: SampleProduct }): void => {
    current = environment;
  },
  /** The fake platform; fails before `BeforeAll`. */
  requireFakePlatform: (): FakePlatform => {
    if (current === undefined) throw new Error("The fake platform is not running.");
    return current.fakePlatform;
  },
  /** Stops both. */
  stop: async (): Promise<void> => {
    await current?.product.stop();
    await current?.fakePlatform.stop();
    current = undefined;
  },
};
