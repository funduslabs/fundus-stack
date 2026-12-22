import type { IRegisteredProduct } from "./IRegisteredProduct.ts";

/** What the SpiceDB schema and the permission catalogue need of a product: its names and its manifest, if one is known. */
export type IKnownProduct = Pick<IRegisteredProduct, "slug" | "namespace" | "manifest">;
