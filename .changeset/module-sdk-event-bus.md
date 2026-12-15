---
"@fundusstack/module-sdk": minor
---

Add the event bus and the new platform object (breaking).

- Events: `defineEvent` (`direction` `emitted` or `accepted`), `serverEvent<Data>(type)`, `usePublish`, `useEvent` and `on` for the `listeners` of `defineModule`. `publish` returns an `IResult` and refuses an emitted event of another module and a server event with `forbidden`. Browser events never leave the tab; there is no replay and no answer, and a failing handler affects nobody else. Server events arrive in the small envelope `id`, `type`, `tenantId`, `occurredAt`, `data` and optional `audience`, with types `<slug>.<resource>.<event>`.
- The host creates one `createPlatformRuntime({ server: createEventStream(…), language, theme })` per page and renders `PlatformRuntimeProvider` with it; `createPluginRegistry({ bus })` runs the listeners of enabled modules, which load their handler on the first event and get the payload and the platform object. `createEventBus` and `createPreferencesStore` are exported on their own.
- The platform object has `module` (`slug`, `name`, `version`) instead of `product`, and no `i18n` and no `useEvents` any more. `useLanguage()` and `useTheme()` return the language and the theme (`light` or `dark`) and update when they change. A module brings and loads its own translations: `ModuleTranslations`, `TranslationResource`, `TranslationSource`, `createModuleI18n`, `PlatformI18n` and the `translations` of `defineRoutes` are removed, and `i18next` is no dependency any more.
- `createPlatform` is synchronous and takes `module` instead of `product`, `translations` and `events`.
- `createTestPlatform` takes `module` and `theme` instead of `product` and `translations`, and returns `runtime`, `publish`, `setLanguage`, `setTheme` and `errors`; `TestPlatformProvider` takes that test platform as `platform`. Without a `fetch` handler, requests of the test platform go to the global `fetch` (MSW).
- `PlatformEventHandler` moved to `/host`, typed with the small envelope.
