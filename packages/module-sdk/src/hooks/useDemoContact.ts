import { attempt } from "@fundusstack/platform-sdk/core";
import { usePlatform } from "../PlatformContext.tsx";
import { usePlatformRuntime } from "./usePlatformRuntime.ts";

/** The media type of the platform API. */
const JSON_API = "application/vnd.api+json";

/**
 * Reports that somebody opened "Talk to us" in place of a feature that is
 * off in this demo, if the installation wants to know. Nobody waits for the
 * report, and one that fails is dropped: the link has opened already.
 *
 * @param feature - The full name of the feature, `<slug>.<name>`.
 * @returns The function that reports a click, or `undefined` when nothing is reported.
 */
export function useDemoContact(feature: string): (() => void) | undefined {
  const { fetch } = usePlatform();
  const { demoMode } = usePlatformRuntime();
  if (demoMode.status !== "active" || demoMode.isContactReported !== true) return undefined;
  return () => {
    void attempt(() =>
      fetch("/api/platform/v1/organization/demo-contact-requests", {
        method: "POST",
        headers: { accept: JSON_API, "content-type": JSON_API },
        body: JSON.stringify({ data: { type: "demo-contact-requests", attributes: { feature } } }),
        // The report arrives also when the link replaces the page.
        keepalive: true,
      }),
    );
  };
}
