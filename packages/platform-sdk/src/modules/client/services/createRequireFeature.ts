import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { DEMO_MODE_TIMEOUT_MS } from "../constants/DEMO_MODE_TIMEOUT_MS.ts";
import { platformError } from "../errors/platformError.ts";
import type { IRequireFeature } from "../interfaces/IRequireFeature.ts";
import { withTimeLimit } from "./withTimeLimit.ts";

/**
 * The function with which a service refuses the features it declared as off
 * in demos (`demoFeatures` of its manifest). An operation calls it after its
 * permission check and before it calls or stores anything:
 *
 * ```ts
 * export const requireFeature = createRequireFeature(demoFeatures);
 * const available = await requireFeature(platformOfCaller, "import_files");
 * if (!available.isOk) return available;
 * ```
 *
 * It asks the platform on every use and keeps no answer. A tenant that is no
 * demo goes on, a demo is refused with `403` `feature_off_in_demo`, and
 * whenever the platform does not say which one it is (no answer in time, any
 * error, `404` of a platform that does not know the demo mode, an answer it
 * cannot read) the feature is refused with `503` `demo_mode_unknown`. A name
 * that is not declared does not compile.
 *
 * @param features - The declared features, the same constant the manifest publishes.
 * @returns The function that asks for a feature by its name.
 */
export function createRequireFeature<const TFeatures extends readonly { readonly name: string }[]>(
  features: TFeatures,
): IRequireFeature<TFeatures[number]["name"]> {
  const names = new Set(features.map((feature) => feature.name));
  return async (caller, name): Promise<IResult<void, IApiError>> => {
    // Only code without types gets here; the interface would not know that the feature is off.
    if (!names.has(name)) return err(platformError("internal", `The feature ${name} is not declared.`));
    const mode = await withTimeLimit(DEMO_MODE_TIMEOUT_MS, (signal) => caller.demoMode.get({ signal }));
    if (!mode.isOk) {
      const { retryAfter } = mode.error;
      return err({
        ...platformError("demo_mode_unknown", "The feature cannot be used right now. Try again later."),
        ...(retryAfter === undefined ? {} : { retryAfter }),
        cause: mode.error,
      });
    }
    if (mode.value.isActive) {
      return err(platformError("feature_off_in_demo", `The feature ${name} is off in demos.`));
    }
    return ok(undefined);
  };
}
