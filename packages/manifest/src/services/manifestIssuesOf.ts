import type { ManifestIssue } from "../interfaces/ManifestIssue.ts";
import type { ParsedManifest } from "../interfaces/ParsedManifest.ts";
import { placeholdersOf } from "./placeholdersOf.ts";

/**
 * The rules that span several members of a manifest whose members are each
 * valid: unique permission names, and notifications only of the product's
 * events whose templates use `{field}` placeholders alone.
 */
export function manifestIssuesOf(manifest: ParsedManifest): ManifestIssue[] {
  const names = manifest.permissions.map((permission) => permission.name);
  return [
    ...names.flatMap((_name, index) => repeated(names, index, ["permissions", index, "name"])),
    ...notificationIssuesOf(manifest),
  ];
}

/** Notifications of events that are not the product's, and braces outside placeholders. */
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
      ...(notification.event.startsWith(`${manifest.slug}.`)
        ? []
        : [{ path: at("event"), message: `must start with ${manifest.slug}.` }]),
      ...texts,
    ];
  });
}

/** An issue when the value at `index` already occurred before it. */
function repeated(values: readonly string[], index: number, path: (string | number)[]): ManifestIssue[] {
  const value = values[index];
  return value !== undefined && values.indexOf(value) < index
    ? [{ path, message: `${value} is repeated.` }]
    : [];
}
