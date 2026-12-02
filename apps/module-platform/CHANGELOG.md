# @funduslabs/module-platform

## 0.2.0

### Minor Changes

- dc11aad: Organisation screens in the host (ADR G-0011 §9): the users of the organisation with search, status filter and sorting; inviting by email, resending and revoking invitations; one user's profile with deactivating, reactivating and deleting (GDPR erasure), and their authenticator apps (reset), sessions and personal access tokens (end); and the organisation's settings (name, default language, authenticator app required). English and German. Controls follow the user's tenant-wide permissions; the platform API decides. The host's pages get `fetch` from `useHost()` and the hooks of `@funduslabs/platform-sdk/react`.

## 0.1.0

### Minor Changes

- 0512a3a: `module-platform`, the Module Federation host (ADR G-0011 §4, ADR G-0016): after sign-in it reads the session and the products the user may use, registers their remotes, loads each `./routes`, builds the route tree once and renders the `AppShell` layout with product switcher, the navigation of the manifests, user menu and tenant name in English and German; unavailable products (`incompatible`, `unreachable`, failing remotes) are shown as such, products the user may not use are never loaded. Each product gets its `usePlatform()` object; `PluginSlot` renders slot fills, empty without plugins.

  `service-platform` serves the host's build on tenant origins (`FUNDUS_MODULE_PLATFORM_DIR`, with a Content Security Policy of the tenant origin only), serves module assets at `/_modules/<slug>/<version>/<path>` for users who may use the product (ADR G-0016 §3.3), and `products` gains `localizedName`, `module`, `navigation` and `slotFills` for the products the caller may use (§6.3.5, §7.3). The image `fundus-platform` contains the host.

### Patch Changes

- Updated dependencies [0512a3a]
- Updated dependencies [0512a3a]
  - @funduslabs/module-sdk@0.2.0
  - @funduslabs/ui@1.1.0
