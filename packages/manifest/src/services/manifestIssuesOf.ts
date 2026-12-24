import type { IManifestIssue } from "../interfaces/IManifestIssue.ts";
import type { IParsedManifest } from "../interfaces/IParsedManifest.ts";
import { placeholdersOf } from "./placeholdersOf.ts";

/**
 * The rules that span several members of a manifest whose members are each
 * valid: unique names of permissions, secrets and features that are off in demos, and
 * notifications only of the product's events whose templates use `{field}` placeholders alone.
 *
 * @param manifest - The manifest after each member passed its own schema.
 * @returns The broken rules, each with its location; empty when there are none.
 */
export function manifestIssuesOf(manifest: IParsedManifest): IManifestIssue[] {
  const names = manifest.permissions.map((permission) => permission.name);
  const secrets = manifest.secrets.map((secret) => secret.name);
  const demoFeatures = manifest.demoFeatures.map((feature) => feature.name);
  return [
    ...names.flatMap((_name, index) => repeated(names, index, ["permissions", index, "name"])),
    ...secrets.flatMap((_name, index) => repeated(secrets, index, ["secrets", index, "name"])),
    ...demoFeatures.flatMap((_name, index) => repeated(demoFeatures, index, ["demoFeatures", index, "name"])),
    ...notificationIssuesOf(manifest),
  ];
}

/** Notifications of events that are not the product's, and braces outside placeholders. */
function notificationIssuesOf(manifest: IParsedManifest): IManifestIssue[] {
  return manifest.notifications.flatMap((notification, index) => {
    const at = (...path: readonly (string | number)[]): (string | number)[] => [
      "notifications",
      index,
      ...path,
    ];
    const texts = (["title", "body"] as const).flatMap((member) =>
      Object.entries(notification[member]).flatMap(([language, text]): IManifestIssue[] =>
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
function repeated(
  values: readonly string[],
  index: number,
  path: readonly (string | number)[],
): IManifestIssue[] {
  const value = values[index];
  return value !== undefined && values.indexOf(value) < index
    ? [{ path, message: `${value} is repeated.` }]
    : [];
}
