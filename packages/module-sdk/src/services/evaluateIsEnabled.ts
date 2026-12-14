import { err, ok, type IResult } from "@funduslabs/core";
import type { IEnabledFlags } from "../interfaces/IEnabledFlags.ts";
import type { IIsEnabledContext } from "../interfaces/IIsEnabledContext.ts";
import type { IModule } from "../interfaces/IModule.ts";

/**
 * Runs `isEnabled` of a module and of each of its plugins.
 * @param module The checked module.
 * @param context The user.
 * @returns Whether the module and each plugin is active, or why an `isEnabled` threw.
 */
export function evaluateIsEnabled(
  module: IModule,
  context: IIsEnabledContext,
): IResult<IEnabledFlags, string> {
  try {
    const isEnabled = module.isEnabled === undefined || module.isEnabled(context) === true;
    const plugins = (module.plugins ?? []).map(
      (plugin) => plugin.isEnabled === undefined || plugin.isEnabled(context) === true,
    );
    return ok({ isEnabled, plugins });
  } catch (error) {
    return err(`isEnabled threw: ${String(error)}`);
  }
}
