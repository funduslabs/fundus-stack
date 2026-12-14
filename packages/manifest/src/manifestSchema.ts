import { z } from "zod";
import { manifestIssuesOf } from "./manifestIssuesOf.ts";
import { manifestObjectSchema } from "./manifestObjectSchema.ts";
import { withCurrentNames } from "./withCurrentNames.ts";

/**
 * zod schema of `<origin>/.well-known/fundus-manifest`: every member,
 * unknown members rejected, optional members defaulted, and the rules that
 * the manifest alone decides (once every member is valid). What needs the
 * platform (the configured slug, the platform version, event prefixes held
 * by other products, the SpiceDB fragment) the platform checks itself. The
 * member names of the earlier format are accepted (`withCurrentNames`).
 */
export const manifestSchema = z.preprocess(
  withCurrentNames,
  manifestObjectSchema.superRefine(
    (manifest, context) => {
      for (const issue of manifestIssuesOf(manifest)) {
        context.addIssue({ code: "custom", path: [...issue.path], message: issue.message });
      }
    },
    // Only for a manifest whose members are each valid.
    { when: (payload) => payload.issues.length === 0 },
  ),
);
