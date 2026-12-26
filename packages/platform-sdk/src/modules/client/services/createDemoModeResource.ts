import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import type { IDemoModeResource } from "../interfaces/IDemoModeResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import { demoModeSchema } from "../schemas/demoModeSchema.ts";
import { readResource } from "./readResource.ts";

/**
 * The demo mode of the organisation (`/organization/demo-mode`), read-only.
 *
 * @param api - The platform API the requests go through.
 * @returns The demo mode resource.
 */
export function createDemoModeResource(api: IPlatformApi): IDemoModeResource {
  return {
    get: (options) =>
      readResource(
        () =>
          api.GET("/api/platform/v1/organization/demo-mode", {
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/demo-mode", type: "demo-modes", schema: demoModeSchema },
      ),
  };
}
