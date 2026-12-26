import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";
import { useDemoContacts } from "../clients/useDemoContacts.ts";
import { offFeaturesOf } from "./offFeaturesOf.ts";

/**
 * Registers the counter of the clicks on "Talk to us"
 * (`fundus_platform_demo_contact_requests_total`), by `feature`, where the
 * installation reports them. Only the features that are off in demos are
 * reported, so the series are limited by the manifests, and each of them from
 * the start with `0`, so `increase()` sees the first click of a replica too.
 * No attribute names a demo or a person (policy § 10.8 (1)). The first
 * worker of tenancy calls it once, on start (`startTenantDeletionWorker`).
 */
export function observeDemoContacts(): void {
  if (!usePlatformConfig().demos.shouldReportContact) return;
  useTelemetry()
    .meter.createObservableCounter("fundus.platform.demo.contact_requests", {
      description: 'Clicks on "Talk to us" in place of a feature that is off in demos, by feature',
    })
    .addCallback((observer) => {
      const contacts = useDemoContacts();
      for (const feature of new Set([...offFeaturesOf(), ...contacts.keys()])) {
        observer.observe(contacts.get(feature) ?? 0, { feature });
      }
    });
}
