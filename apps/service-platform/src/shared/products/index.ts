/**
 * @file The products of the installation as the whole service sees them:
 * their configuration, the manifests the registry read, and their
 * namespaces. The registry module keeps them current.
 */
export { createProductRegistry } from "./createProductRegistry.ts";
export { defaultPlanOf } from "./defaultPlanOf.ts";
export { findRegisteredProduct } from "./findRegisteredProduct.ts";
export type { ProductConfig } from "./interfaces/ProductConfig.ts";
export type { ProductManifest } from "./interfaces/ProductManifest.ts";
export type { ProductRegistry } from "./interfaces/ProductRegistry.ts";
export type { ProductStatus } from "./interfaces/ProductStatus.ts";
export type { RegisteredProduct } from "./interfaces/RegisteredProduct.ts";
export type { RegistryContext } from "./interfaces/RegistryContext.ts";
export { namespaceOf } from "@funduslabs/manifest";
export { productSlugOfEventSource } from "./productSlugOfEventSource.ts";
export { productOfEventType } from "./productOfEventType.ts";
