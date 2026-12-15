import type {
  Language,
  ModuleRoutes,
  Platform,
  PlatformPrincipal,
  PlatformTenant,
} from "@fundusstack/module-sdk";

/** A text in English, German and possibly further languages. */
type LocalizedText = Readonly<Record<string, string>> & { readonly en: string; readonly de: string };

/** Who is signed in, in which tenant, with which tenant-wide permissions. */
export interface HostSession {
  readonly principal: PlatformPrincipal;
  readonly tenant: PlatformTenant;
  /** Effective tenant-wide permissions (`platform.manage_users`, `notes.use`, …). */
  readonly permissions: readonly string[];
  readonly language: Language;
}

/** A navigation entry of a product, with its path below `/<slug>`. */
export interface HostNavigationEntry {
  readonly id: string;
  readonly label: LocalizedText;
  readonly path: string;
  readonly icon: string;
  readonly children: readonly HostNavigationEntry[];
}

/** A command a product adds to the command menu, with its path below `/<slug>`. */
interface HostCommand {
  readonly id: string;
  readonly label: LocalizedText;
  readonly path: string;
  /** Opens `path` with `?action=<action>`, which the product's page answers. */
  readonly action?: string;
  readonly icon: string;
  /** Further words the search matches. */
  readonly keywords?: LocalizedText;
}

/** What a product renders into a slot. */
interface HostSlotFill {
  readonly slot: string;
  readonly expose: string;
  readonly label?: LocalizedText;
  readonly order: number;
}

/** A product the user may use, as the platform describes it (`GET /organization/products`). */
export interface HostProduct {
  readonly slug: string;
  readonly version: string;
  readonly name: LocalizedText;
  readonly status: "available" | "incompatible" | "unreachable";
  /** The remote; `null` when the platform does not let the host load it. */
  readonly module: { readonly remoteName: string; readonly entry: string } | null;
  readonly navigation: readonly HostNavigationEntry[];
  /** The commands of its manifest the user may see. */
  readonly commands: readonly HostCommand[];
  readonly slotFills: readonly HostSlotFill[];
}

/** A product whose `./routes` the host loaded. */
export interface LoadedProduct {
  readonly product: HostProduct;
  /** The product's platform object; slot fills of the product get it too. */
  readonly platform: Platform;
  /** The default export of the product's `./routes`. */
  readonly routes: ModuleRoutes;
}

/** A product the user may use that the host cannot show, and why. */
export interface UnavailableProduct {
  readonly product: HostProduct;
  readonly reason: string;
}

/** Everything the host knows after it started. */
export interface HostState {
  readonly session: HostSession;
  readonly loaded: readonly LoadedProduct[];
  readonly unavailable: readonly UnavailableProduct[];
}
