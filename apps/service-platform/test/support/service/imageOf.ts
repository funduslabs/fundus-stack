/** The environment variables that name the images of a run (`scripts/runFeatures.ts` sets them). */
const IMAGE_VARIABLES = {
  platform: "SERVICE_PLATFORM_IMAGE",
  gateway: "SERVICE_GATEWAY_IMAGE",
  appPlatform: "APP_PLATFORM_IMAGE",
} as const;

/**
 * The image of `service-platform`, `service-gateway` or `app-platform` that the run built
 * from its Dockerfile (policy 06 § 6.3 (1)).
 */
export function imageOf(service: keyof typeof IMAGE_VARIABLES): string {
  const variable = IMAGE_VARIABLES[service];
  const image = process.env[variable];
  if (image === undefined || image === "")
    throw new Error(
      `${variable} is not set: run the features with pnpm test:features, which builds the images.`,
    );
  return image;
}
