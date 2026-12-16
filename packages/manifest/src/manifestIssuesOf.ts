import type { ManifestIssue } from "./interfaces/ManifestIssue.ts";
import type { ParsedManifest } from "./interfaces/ParsedManifest.ts";
import { placeholdersOf } from "./placeholdersOf.ts";

/** At most this many navigation entries, children included (ADR G-0016 §6). */
const MAX_NAVIGATION_ENTRIES = 20;

/**
 * The rules that span several members of a manifest whose members are each
 * valid: unique event types, every referenced permission declared, unique
 * names and ids, at most 20 navigation entries, offered slots under the
 * product's slug, `targetVersion` on fills of other products' slots, and
 * notifications only of the product's events whose templates use `{field}`
 * placeholders alone.
 */
export function manifestIssuesOf(manifest: ParsedManifest): ManifestIssue[] {
  return [
    ...eventIssuesOf(manifest),
    ...permissionIssuesOf(manifest),
    ...navigationIssuesOf(manifest),
    ...slotIssuesOf(manifest),
    ...notificationIssuesOf(manifest),
  ];
}

/** Repeated event types. */
function eventIssuesOf(manifest: ParsedManifest): ManifestIssue[] {
  return manifest.events.flatMap((_type, index) => repeated(manifest.events, index, ["events", index]));
}

/** Repeated permission names, and references to undeclared permissions. */
function permissionIssuesOf(manifest: ParsedManifest): ManifestIssue[] {
  const names = manifest.permissions.map((permission) => permission.name);
  const declared = new Set(["use", ...names]);
  /** An issue when a referenced permission is neither `use` nor declared. */
  function undeclared(permission: string | undefined, path: (string | number)[]): ManifestIssue[] {
    return permission === undefined || declared.has(permission)
      ? []
      : [{ path, message: `${permission} is not a declared permission.` }];
  }
  return [
    ...names.flatMap((_name, index) => repeated(names, index, ["permissions", index, "name"])),
    ...manifest.navigation.flatMap((entry, index) => [
      ...undeclared(entry.permission, ["navigation", index, "permission"]),
      ...(entry.children ?? []).flatMap((child, childIndex) =>
        undeclared(child.permission, ["navigation", index, "children", childIndex, "permission"]),
      ),
    ]),
    ...manifest.slots.fills.flatMap((fill, index) =>
      undeclared(fill.permission, ["slots", "fills", index, "permission"]),
    ),
  ];
}

/** Too many navigation entries, and repeated ids. */
function navigationIssuesOf(manifest: ParsedManifest): ManifestIssue[] {
  const entries = manifest.navigation.flatMap((entry, index) => [
    { id: entry.id, path: ["navigation", index, "id"] },
    ...(entry.children ?? []).map((child, childIndex) => ({
      id: child.id,
      path: ["navigation", index, "children", childIndex, "id"],
    })),
  ]);
  const ids = entries.map((entry) => entry.id);
  return [
    ...(entries.length > MAX_NAVIGATION_ENTRIES
      ? [{ path: ["navigation"], message: `must have at most ${MAX_NAVIGATION_ENTRIES} entries.` }]
      : []),
    ...entries.flatMap((entry, index) => repeated(ids, index, entry.path)),
  ];
}

/** Offers outside the product's slug or repeated, and fills of others' slots without `targetVersion`. */
function slotIssuesOf(manifest: ParsedManifest): ManifestIssue[] {
  const ids = manifest.slots.offers.map((offer) => offer.id);
  return [
    ...manifest.slots.offers.flatMap((offer, index) => [
      ...(offer.id.startsWith(`${manifest.slug}.`)
        ? []
        : [{ path: ["slots", "offers", index, "id"], message: `must start with ${manifest.slug}.` }]),
      ...repeated(ids, index, ["slots", "offers", index, "id"]),
    ]),
    ...manifest.slots.fills.flatMap((fill, index) =>
      fill.slot.startsWith(`${manifest.slug}.`) || fill.targetVersion !== undefined
        ? []
        : [
            {
              path: ["slots", "fills", index, "targetVersion"],
              message: "is required for a slot of another product or the platform.",
            },
          ],
    ),
  ];
}

/**
 * Templates of events that are not the product's, and braces outside
 * placeholders. A manifest of the earlier format lists its events; then the
 * event must be one of them.
 */
function notificationIssuesOf(manifest: ParsedManifest): ManifestIssue[] {
  return manifest.notifications.flatMap((notification, index) => {
    const at = (...path: (string | number)[]): (string | number)[] => ["notifications", index, ...path];
    const texts = (["title", "body"] as const).flatMap((member) =>
      Object.entries(notification[member]).flatMap(([language, text]): ManifestIssue[] =>
        placeholdersOf(text) === undefined
          ? [{ path: at(member, language), message: "{ and } may only form {field} placeholders." }]
          : [],
      ),
    );
    return [
      ...eventProblemOf(manifest, notification.event).map((message) => ({ path: at("event"), message })),
      ...texts,
    ];
  });
}

/** Why an event cannot create a notification of this product, if it cannot. */
function eventProblemOf(manifest: ParsedManifest, event: string): string[] {
  if (manifest.events.length > 0) {
    return manifest.events.includes(event) ? [] : ["must be one of the listed events."];
  }
  return event.startsWith(`${manifest.slug}.`) ? [] : [`must start with ${manifest.slug}.`];
}

/** An issue when the value at `index` already occurred before it. */
function repeated(values: readonly string[], index: number, path: (string | number)[]): ManifestIssue[] {
  const value = values[index];
  return value !== undefined && values.indexOf(value) < index
    ? [{ path, message: `${value} is repeated.` }]
    : [];
}
