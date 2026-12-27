import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { execFile } from "node:child_process";
import { join, resolve } from "node:path";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { enforceRateLimit } from "../../../services/enforceRateLimit.ts";
import { useLogoConversions } from "../clients/useLogoConversions.ts";
import { LOGO_CONVERTER } from "../constants/LOGO_CONVERTER.ts";
import { LOGO_LIMITS } from "../constants/LOGO_LIMITS.ts";
import type { IConversionEnd } from "../interfaces/IConversionEnd.ts";
import type { ILogo } from "../interfaces/ILogo.ts";
import { logoOfConversion } from "./logoOfConversion.ts";

/**
 * Converts a logo in a child process of its own (`convertLogo`), which ends
 * with the conversion or after `LOGO_LIMITS.conversionMs`, whatever the file
 * makes it do. A replica converts one at a time, those of several tenants in
 * the order they came (`useLogoConversions`), and a tenant has a limit for
 * all replicas, because every conversion costs the service a processor core.
 * Only what gets a place in the queue counts against it.
 *
 * @param context - The request context, whose logger takes a conversion that broke.
 * @param tenantId - The tenant whose logo it is.
 * @param bytes - The bytes of the file.
 * @returns The logo, why there is none, `rate_limited` (`429`) or `unavailable` (`503`) when there is no place in the queue.
 */
export async function runLogoConversion(
  context: IWorkContext,
  tenantId: string,
  bytes: Uint8Array,
): Promise<IResult<ILogo, IRequestError>> {
  const conversion = useLogoConversions().run(tenantId, async () => {
    const allowed = await enforceRateLimit({
      policy: "logos",
      key: `logos:${tenantId}`,
      limit: LOGO_LIMITS.conversionsPerTenant,
      windowMs: LOGO_LIMITS.windowMs,
    });
    return allowed.isOk ? logoOfConversion(await convert(bytes), context.logger) : allowed;
  });
  if (conversion !== undefined) return conversion;
  return err({ code: "unavailable", detail: "Other logos are being converted. Try again in a moment." });
}

/**
 * Runs the child process: with an empty environment, because that of the
 * service holds its secrets, and with the permission to read its own folder
 * and nothing else: no other file, no process, no thread. Node.js cannot
 * close the network that way.
 */
function convert(bytes: Uint8Array): Promise<IConversionEnd> {
  // `.output/` in the working directory, as `migrations/`.
  const directory = resolve(LOGO_CONVERTER.directory);
  const options = [
    "--permission",
    `--allow-fs-read=${directory}`,
    "--disallow-code-generation-from-strings",
    `--wasm-max-mem-pages=${LOGO_LIMITS.memoryPages}`,
    `--max-old-space-size=${LOGO_LIMITS.heapMegabytes}`,
  ];
  return new Promise((settle) => {
    const child = execFile(
      process.execPath,
      [...options, join(directory, LOGO_CONVERTER.file)],
      {
        env: {},
        timeout: LOGO_LIMITS.conversionMs,
        killSignal: "SIGKILL",
        maxBuffer: LOGO_CONVERTER.answerLength,
      },
      (error, output) => settle({ error, output }),
    );
    // A process that ended before it read the file closes its input; how it ended says why.
    child.stdin?.on("error", () => undefined);
    child.stdin?.end(bytes);
  });
}
