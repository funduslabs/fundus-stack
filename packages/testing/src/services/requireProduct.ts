import { strictEqual } from "node:assert/strict";
import type { FakePlatformWorld } from "../interfaces/FakePlatformWorld.ts";

/** Fails unless a step names the product under test. */
export function requireProduct(world: FakePlatformWorld, product: string): void {
  strictEqual(
    product,
    world.fakePlatform.productSlug,
    `The fake platform plays ${world.fakePlatform.productSlug}.`,
  );
}
