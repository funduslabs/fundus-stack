import type { LocalizedText } from "@funduslabs/manifest";

/**
 * What the host gets of a product the caller may use (ADR G-0016 §6.3.5):
 * the remote, the navigation the caller may see and the slot fills the
 * caller may see. Product origins and manifest URLs are not part of it.
 */
export interface ProductModuleView {
  /** The remote's name and its entry on the tenant origin. */
  readonly module: { readonly remoteName: string; readonly entry: string };
  /** Navigation entries with paths below `/<slug>`. */
  readonly navigation: readonly ProductNavigationView[];
  /** Fills of slots the product renders into. */
  readonly slotFills: readonly ProductSlotFillView[];
}

/** One navigation entry the caller may see. */
export interface ProductNavigationView {
  readonly id: string;
  readonly label: LocalizedText;
  /** Absolute, below `/<slug>`. */
  readonly path: string;
  readonly icon: string;
  readonly children: readonly ProductNavigationView[];
}

/** One slot fill the caller may see. */
export interface ProductSlotFillView {
  readonly slot: string;
  readonly expose: string;
  readonly label?: LocalizedText;
  readonly order: number;
}
