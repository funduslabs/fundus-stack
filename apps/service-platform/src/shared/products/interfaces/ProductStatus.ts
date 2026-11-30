/**
 * Whether the platform can serve a product: its manifest was read and fits
 * (`available`), was read but does not fit this platform (`incompatible`),
 * or could not be read (`unreachable`).
 */
export type ProductStatus = "available" | "incompatible" | "unreachable";
