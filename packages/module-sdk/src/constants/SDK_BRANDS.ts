/**
 * The prototypes of what `defineModule`, `definePlugin`,
 * `defineExtensionPoint`, `defineEvent`, `serverEvent` and `on` of this
 * instance of the SDK return. The host accepts only objects with these
 * prototypes, so a module that bundles a copy of the SDK instead of the
 * shared singleton is refused.
 */
export const SDK_BRANDS = {
  module: {},
  plugin: {},
  extensionPoint: {},
  event: {},
  serverEvent: {},
  listener: {},
} as const;
