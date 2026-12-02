import { FundusError } from "@funduslabs/core";
import { buildPlatform } from "../buildPlatform.ts";
import { loadTranslations } from "../i18n/loadTranslations.ts";
import type { ModuleTranslations } from "../interfaces/ModuleRoutes.ts";
import type {
  Platform,
  PlatformFetch,
  PlatformPrincipal,
  PlatformTenant,
  PlatformToast,
} from "../interfaces/Platform.ts";
import { isLanguage, type Language } from "../languages.ts";
import type { PlatformEventStream } from "./createEventStream.ts";

export interface CreatePlatformInput {
  readonly principal: PlatformPrincipal;
  readonly tenant: PlatformTenant;
  readonly product: { readonly slug: string; readonly version: string };
  /** The tenant-wide permissions the principal holds (`mcp_gateway.use`, …). */
  readonly permissions: Iterable<string>;
  readonly language: Language;
  /** The product's translations, from its `defineRoutes`. */
  readonly translations: ModuleTranslations;
  /** The page's realtime channel. */
  readonly events: PlatformEventStream;
  /** Shows a toast in the host's toaster. */
  readonly toast: (toast: PlatformToast) => void;
  /** Default: `createPlatformFetch({ language })`. */
  readonly fetch?: PlatformFetch;
}

/**
 * The platform object of one product (ADR G-0016 §4), built by the host after
 * it loaded the product's `./routes`: it loads the translations, binds `t`
 * to the product's namespace and copies only the members of the contract, so
 * nothing else the host knows (an email address, a token) reaches the module.
 */
export async function createPlatform({
  translations,
  events,
  ...input
}: CreatePlatformInput): Promise<Platform> {
  if (translations === undefined || events === undefined) {
    throw new FundusError(
      "invalid_config",
      "createPlatform needs the product's translations and the event stream.",
    );
  }
  if (!isLanguage(input.language)) {
    throw new FundusError("invalid_config", `The platform does not speak ${JSON.stringify(input.language)}.`);
  }
  const resources = await loadTranslations(translations, input.language);
  return buildPlatform({
    ...input,
    resources,
    subscribe: (type, handler) => events.subscribe(type, handler),
  });
}
