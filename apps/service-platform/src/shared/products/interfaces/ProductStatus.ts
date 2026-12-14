/**
 * Whether the platform can serve a product: it has a manifest that fits
 * (`available`, also while a fetch of it fails), the one read was refused
 * (`incompatible`), or none could ever be read (`unreachable`).
 */
export type ProductStatus = "available" | "incompatible" | "unreachable";
