import { strictEqual } from "node:assert/strict";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";

/** Fails unless a step names the product under test. */
export function requireProduct(world: IFakePlatformWorld, product: string): void {
  strictEqual(
    product,
    world.fakePlatform.productSlug,
    `The fake platform plays ${world.fakePlatform.productSlug}.`,
  );
}
