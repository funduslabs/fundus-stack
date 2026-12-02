/**
 * The slots `module-platform` itself offers (ADR G-0016 §7.1), named
 * `platform.<view>.<place>`. A product fills one with a `slots.fills` entry
 * in its manifest whose `targetVersion` is a range of the platform version.
 * The props each slot passes are part of this package's contract.
 */
export const PLATFORM_SLOTS = {
  /** Cards on the home page of the console, below the products. No props. */
  homeWidgets: "platform.home.widgets",
} as const;

/** The id of one of the platform's slots. */
export type PlatformSlot = (typeof PLATFORM_SLOTS)[keyof typeof PLATFORM_SLOTS];
