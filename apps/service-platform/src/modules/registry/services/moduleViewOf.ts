import { remoteNameOf, satisfiesVersionRange } from "@funduslabs/manifest";
import { heldPermissionIds } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ProductManifest, RegisteredProduct } from "../../../shared/products/index.ts";
import type {
  ProductCommandView,
  ProductModuleView,
  ProductNavigationView,
  ProductSlotFillView,
} from "../interfaces/ProductModuleView.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { licenseGivesAccess } from "../mappers/licenseGivesAccess.ts";
import { licenseStatusOf } from "../mappers/licenseStatusOf.ts";
import { platformSlots } from "./platformSlots.ts";

/** A navigation entry of a manifest, with or without children. */
type ManifestNavigationItem = ProductManifest["navigation"][number];

/** A command of a manifest. */
type ManifestCommand = ProductManifest["commands"][number];

/**
 * What the host may load of a product (ADR G-0016 §6.3.5), or `undefined`
 * when it may load nothing: the product must be `available`, the
 * organization's license must give access and the caller must hold
 * `<namespace>.use`. Navigation entries, commands and slot fills are kept only when
 * the caller holds their permission (default `use`), in one SpiceDB bulk
 * check; a fill also needs its slot offered by an `available` product
 * whose version satisfies `targetVersion`, or by the platform (ADR G-0016
 * §7.3).
 */
export async function moduleViewOf(
  context: RequestContext,
  view: ProductView,
): Promise<ProductModuleView | undefined> {
  const { product, license } = view;
  const manifest = product.manifest;
  if (product.status !== "available" || manifest === undefined) return undefined;
  if (license === undefined || !licenseGivesAccess(licenseStatusOf(license, new Date()))) return undefined;
  const permissionOf = (name: string | undefined): string => `${product.namespace}.${name ?? "use"}`;
  const named = [
    ...manifest.navigation.flatMap((entry) => [entry, ...(entry.children ?? [])]),
    ...manifest.commands,
    ...manifest.slots.fills,
  ].map((item) => permissionOf(item.permission));
  const held = await heldPermissionIds(context, { permissionIds: [permissionOf("use"), ...named] });
  if (!held.has(permissionOf("use"))) return undefined;
  const visible = (item: { readonly permission?: string | undefined }): boolean =>
    held.has(permissionOf(item.permission));
  const navigationOf = (entry: ManifestNavigationItem): ProductNavigationView => ({
    id: entry.id,
    label: entry.label,
    path: entry.path === "/" ? `/${product.slug}` : `/${product.slug}${entry.path}`,
    icon: entry.icon,
    children:
      "children" in entry && entry.children !== undefined
        ? entry.children.filter(visible).map(navigationOf)
        : [],
  });
  const commandOf = (command: ManifestCommand): ProductCommandView => ({
    id: command.id,
    label: command.label,
    path: command.path === "/" ? `/${product.slug}` : `/${product.slug}${command.path}`,
    ...(command.action === undefined ? {} : { action: command.action }),
    icon: command.icon,
    ...(command.keywords === undefined ? {} : { keywords: command.keywords }),
  });
  const slotFills: ProductSlotFillView[] = manifest.slots.fills
    .filter((fill) => visible(fill) && slotAccepts(context, product, fill))
    .map((fill) => ({
      slot: fill.slot,
      expose: fill.expose,
      ...(fill.label === undefined ? {} : { label: fill.label }),
      order: fill.order ?? 0,
    }));
  return {
    module: {
      remoteName: remoteNameOf(product.slug),
      entry: `/_modules/${product.slug}/${manifest.version}${manifest.module.entry}`,
    },
    navigation: manifest.navigation.filter(visible).map(navigationOf),
    commands: manifest.commands.filter(visible).map(commandOf),
    slotFills,
  };
}

/**
 * Whether a fill's slot is offered and fits: one of the platform's slots
 * for a platform version in `targetVersion`, one the product offers
 * itself, or one an `available` product offers in a version in
 * `targetVersion`.
 */
function slotAccepts(
  context: RequestContext,
  product: RegisteredProduct,
  fill: ProductManifest["slots"]["fills"][number],
): boolean {
  const owner = fill.slot.split(".")[0];
  if (owner === "platform") {
    return (
      platformSlots.has(fill.slot) &&
      fill.targetVersion !== undefined &&
      satisfiesVersionRange(fill.targetVersion, context.build.version)
    );
  }
  const offering =
    owner === product.slug
      ? product
      : context.registry.products.find((candidate) => candidate.slug === owner);
  const offered = offering?.manifest;
  if (offering?.status !== "available" || offered === undefined) return false;
  if (!offered.slots.offers.some((offer) => offer.id === fill.slot)) return false;
  if (fill.targetVersion === undefined) return owner === product.slug;
  return satisfiesVersionRange(fill.targetVersion, offered.version);
}
