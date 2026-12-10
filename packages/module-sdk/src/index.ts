export { defineRoutes } from "./defineRoutes.ts";
export type {
  CreateModuleRoutes,
  DefineRoutesOptions,
  ModuleParentRoute,
  ModuleRouterContext,
  ModuleRoutes,
  ModuleTranslations,
  TranslationResource,
  TranslationSource,
} from "./interfaces/ModuleRoutes.ts";
export type {
  DateInput,
  Platform,
  PlatformEventHandler,
  PlatformFetch,
  PlatformI18n,
  PlatformNotifications,
  PlatformPermissions,
  PlatformPrincipal,
  PlatformProduct,
  PlatformTenant,
  PlatformToast,
  ToastTone,
  TranslateFunction,
  TranslationValues,
  UseEvents,
} from "./interfaces/Platform.ts";
export { isLanguage, type Language, SUPPORTED_LANGUAGES } from "./languages.ts";
export { PLATFORM_SLOTS, type PlatformSlot } from "./platformSlots.ts";
export { useEvents, usePlatform } from "./PlatformContext.tsx";
export { useRequestedAction } from "./useRequestedAction.ts";

// The host side: only module-platform uses these. They live in the root
// entry because a host provides the shared singleton only when it imports it.
export {
  type CreateEventStreamOptions,
  createEventStream,
  type PlatformEventStream,
} from "./host/createEventStream.ts";
export { type CreateModuleRouteInput, createModuleRoute } from "./host/createModuleRoute.tsx";
export { type CreatePlatformInput, createPlatform } from "./host/createPlatform.ts";
export { type CreatePlatformFetchOptions, createPlatformFetch } from "./host/createPlatformFetch.ts";
export { isModuleRoutes } from "./defineRoutes.ts";
export { isOwnOriginPath } from "./isOwnOriginPath.ts";
export { PlatformProvider, type PlatformProviderProps } from "./PlatformContext.tsx";
