import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { HAND_OVER_DELAY_SECONDS } from "../constants/HAND_OVER_DELAY_SECONDS.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";

/**
 * Warns at the start when a service manages demos and a request may take as
 * long to arrive (`durations.requestBody`) as a demo waits for its hand-over:
 * then a request from the filling can still arrive afterwards. It is refused
 * all the same (`phaseChangeOf`), but the cut-off is no second barrier any
 * more.
 *
 * @param context - The logger of the service.
 */
export function warnOfLongRequests(context: IWorkContext): void {
  const { demos, durations } = usePlatformConfig();
  if (demos.service === undefined || durations.requestBody < HAND_OVER_DELAY_SECONDS * 1000) return;
  context.logger.warn("requests may arrive after the hand-over of a demo", {
    setting: "platform.durations.requestBody",
    requestBodyMs: durations.requestBody,
    handOverDelayMs: HAND_OVER_DELAY_SECONDS * 1000,
  });
}
