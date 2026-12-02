import { manifestIssuesOf } from "./manifestIssuesOf.ts";
import { manifestObjectSchema } from "./manifestObjectSchema.ts";

/**
 * zod schema of `<origin>/fundus-manifest.json`, manifest version 1 (ADR
 * G-0016 §6): every member, unknown members rejected, optional members
 * defaulted, and the rules of §6.1 that the manifest alone decides (once
 * every member is valid). What
 * needs the platform (the configured slug, the platform version, event
 * prefixes held by other products, the SpiceDB fragment) the platform
 * checks itself.
 */
export const manifestSchema = manifestObjectSchema.superRefine(
  (manifest, context) => {
    for (const issue of manifestIssuesOf(manifest)) {
      context.addIssue({ code: "custom", path: [...issue.path], message: issue.message });
    }
  },
  // Only for a manifest whose members are each valid.
  { when: (payload) => payload.issues.length === 0 },
);
