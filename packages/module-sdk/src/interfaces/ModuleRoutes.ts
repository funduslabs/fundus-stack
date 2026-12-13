import type { QueryClient } from "@tanstack/react-query";
import type { AnyRoute, createRootRouteWithContext } from "@tanstack/react-router";
import type { Language } from "../languages.ts";
import type { Platform } from "./Platform.ts";

/**
 * The router context every route of a module sees in `loader` and
 * `beforeLoad` (ADR G-0016 §4.4): the platform object of its own product and
 * the host's query client.
 */
export interface ModuleRouterContext {
  readonly platform: Platform;
  readonly queryClient: QueryClient;
}

/**
 * The route the host creates for `/<slug>`: the parent of every route a
 * module defines. Its context is {@link ModuleRouterContext}.
 */
export type ModuleParentRoute = ReturnType<
  ReturnType<typeof createRootRouteWithContext<ModuleRouterContext>>
>;

/** i18next resources of one language: nested objects of strings. */
export interface TranslationResource {
  readonly [key: string]: string | TranslationResource;
}

/** The resources of one language, or a lazy loader (`() => import("./locales/de.json")`). */
export type TranslationSource =
  | TranslationResource
  | (() => Promise<TranslationResource | { readonly default: TranslationResource }>);

/** The resources of the product's i18n namespace, in every supported language. */
export type ModuleTranslations = Readonly<Record<Language, TranslationSource>>;

/** @deprecated Removed with FUN-210, together with `defineRoutes`. */
export interface DefineRoutesOptions {
  readonly translations: ModuleTranslations;
}

/**
 * Creates the module's routes as children of the host's `/<slug>` route.
 * @deprecated Removed with FUN-210: use `ICreateModuleRoutes`, the value of `platformRoutes`.
 */
export type CreateModuleRoutes = (parentRoute: ModuleParentRoute) => readonly AnyRoute[];

/**
 * What `./routes` default-exports: the result of `defineRoutes`.
 * @deprecated Removed with FUN-210, together with `defineRoutes`.
 */
export interface ModuleRoutes {
  readonly createRoutes: CreateModuleRoutes;
  readonly translations: ModuleTranslations;
}
