import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Whether a slug is that of the service that manages the demos
 * (`platform.demos.service`). It is no product, so the registry does not
 * know it. Without the configuration no slug is.
 *
 * @param slug - The slug of a service.
 * @returns Whether it is the service for demos.
 */
export function isDemoService(slug: string): boolean {
  return usePlatformConfig().demos.service?.slug === slug;
}
