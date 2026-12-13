export { defineModule } from "./services/defineModule.ts";
export { defineExtensionPoint } from "./services/defineExtensionPoint.ts";
export { definePlugin } from "./services/definePlugin.ts";
export { type } from "./services/type.ts";
export { localizedText } from "./schemas/localizedText.ts";
export { usePlugin } from "./hooks/usePlugin.ts";
export { platformRoutes } from "./extensionPoints/platformRoutes.ts";
export { platformNavigationItems } from "./extensionPoints/platformNavigationItems.ts";
export { platformCommands } from "./extensionPoints/platformCommands.ts";
export { platformHomeWidgets } from "./extensionPoints/platformHomeWidgets.ts";
export type { IModule } from "./interfaces/IModule.ts";
export type { IModuleListener } from "./interfaces/IModuleListener.ts";
export type { IExtensionPoint } from "./interfaces/IExtensionPoint.ts";
export type { IExtensionPointKind } from "./interfaces/IExtensionPointKind.ts";
export type { IPlugin } from "./interfaces/IPlugin.ts";
export type { IPluginInput } from "./interfaces/IPluginInput.ts";
export type { IPluginModule } from "./interfaces/IPluginModule.ts";
export type { IUsedPlugin } from "./interfaces/IUsedPlugin.ts";
export type { IUsePluginResult } from "./interfaces/IUsePluginResult.ts";
export type { IIsEnabled } from "./interfaces/IIsEnabled.ts";
export type { IIsEnabledContext } from "./interfaces/IIsEnabledContext.ts";
export type { IStandardSchema } from "./interfaces/IStandardSchema.ts";
export type { IType } from "./interfaces/IType.ts";
export type { ICreateModuleRoutes } from "./interfaces/ICreateModuleRoutes.ts";
export type { IMetaInputOf } from "./interfaces/IMetaInputOf.ts";
export type { IMetaOutputOf } from "./interfaces/IMetaOutputOf.ts";
export type { IPropsOf } from "./interfaces/IPropsOf.ts";
export type { IValueOf } from "./interfaces/IValueOf.ts";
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
export type {
  ModuleParentRoute,
  ModuleRouterContext,
  ModuleTranslations,
  TranslationResource,
  TranslationSource,
} from "./interfaces/ModuleRoutes.ts";
export { isLanguage, type Language, SUPPORTED_LANGUAGES } from "./languages.ts";
export { useEvents, usePlatform } from "./PlatformContext.tsx";
export { useRequestedAction } from "./useRequestedAction.ts";

// Deprecated: removed with FUN-210, when the host loads modules by their module configuration.
export { defineRoutes } from "./defineRoutes.ts";
export type { CreateModuleRoutes, DefineRoutesOptions, ModuleRoutes } from "./interfaces/ModuleRoutes.ts";
export { PLATFORM_SLOTS, type PlatformSlot } from "./platformSlots.ts";
