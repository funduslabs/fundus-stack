import type { PRODUCT_STATES } from "../constants/PRODUCT_STATES.ts";

/** A state of a product, with its heading and its badge. */
export type IProductState = (typeof PRODUCT_STATES)[number];
