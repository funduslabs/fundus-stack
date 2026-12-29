# Features that are off in demos

An installation can have **demos**: tenants with an end date and invented data, for people who try a product. Some features
make no sense there, for example those that connect a system of one's own and need real credentials. A product **declares**
these features once. Its service refuses them in a demo, and its module shows something else in their place.

For every other tenant nothing changes: customers and self-hosted installations have every feature. This is no licensing
and no general system of feature flags, and no code asks "is this a demo". It asks for a feature by its name.

## Example: importing files is off in demos

### 1. Declare the feature

One constant in the contracts package of the product, which the manifest, the service and the module import:

```ts
// packages/notes-contracts/src/constants/DEMO_FEATURES.ts
/** The features of notes that are off in demos. */
export const DEMO_FEATURES = [
  { name: "import_files", title: { en: "Import files", de: "Dateien importieren" } },
] as const;

/** The name of a feature that is off in demos. */
export type IDemoFeatureName = (typeof DEMO_FEATURES)[number]["name"];
```

```ts
// packages/notes-contracts/src/manifest.ts
export const manifest = defineManifest({
  slug: "notes",
  name: { en: "Notes", de: "Notizen" },
  requiredPlatformVersion: "^3.2", // a platform that knows `demoFeatures`
  demoFeatures: DEMO_FEATURES,
});
```

`requiredPlatformVersion` **must** name a platform that knows `demoFeatures`; an older one refuses the manifest, like every
member it does not know. A product that declares nothing changes nothing.

### 2. Refuse it in the service

```ts
// apps/service-notes/src/services/requireFeature.ts
import { DEMO_FEATURES } from "@fundusstack/notes-contracts";
import { createRequireFeature } from "@fundusstack/platform-sdk";

/** Refuses the features of notes that are off in demos. */
export const requireFeature = createRequireFeature(DEMO_FEATURES);
```

```ts
// the operation createImport: `caller` is the platform client of the caller, as for the permission check
const allowed = await caller.authz.check({
  resource: `tenant:${tenantId}`,
  permission: "notes_manage",
  consistency: { kind: "full" },
});
if (!allowed.isOk) return allowed;
if (!allowed.value) return err({ code: "permission_missing", detail: "…" });

const available = await requireFeature(caller, "import_files"); // a name that is not declared does not compile
if (!available.isOk) return available;

// only now call or store anything
```

| Answer of the platform                                                    | Result                                                        |
| ------------------------------------------------------------------------- | ------------------------------------------------------------- |
| The tenant is no demo, or a demo that is still being filled with examples | Goes on                                                       |
| The tenant is a demo                                                      | `403` `feature_off_in_demo`                                   |
| None within 5 seconds, an error, `404` or an answer that cannot be read   | `503` `demo_mode_unknown`, with `Retry-After` if there is one |

Rules:

1. **The service enforces it.** Whoever may do everything in a demo can call the API directly, so hiding a button protects
   nothing.
2. **After the permission check, before anything is called or stored.** Declare a feature only for operations whose
   `x-fundus-permission` is neither `public` nor `self`. Their permission check asks the same platform first, so a platform
   that is down refuses no additional request.
3. **Never inside an open database transaction.** `requireFeature` calls the platform. A transaction that waits for the
   answer holds a connection of the pool, and enough of them at once stop the service for everyone.
4. **Do not keep the answer.** `requireFeature` asks on every use: a demo changes its state when its filling ends.
5. **Never declare reading or deleting.** What the filling created stays visible and can be removed.
6. Document both codes in the OpenAPI document of the operation.

### 3. Show something else in the module

```tsx
// apps/module-notes/src/components/ImportButton.tsx
import { useFeature } from "@fundusstack/module-sdk";
import type { IDemoFeatureName } from "@fundusstack/notes-contracts";
import { Button, FeatureOffInDemo } from "@fundusstack/module-sdk/components";

export function ImportButton({ onImport }: IImportButtonProps): JSX.Element {
  const { t } = useTranslation();
  const feature = useFeature("import_files" satisfies IDemoFeatureName);
  if (feature.status === "off") {
    return (
      <FeatureOffInDemo
        variant="inline"
        feature={t("importFiles")}
        contactUrl={feature.contactUrl}
        onContact={feature.onContact}
      />
    );
  }
  return <Button onClick={onImport}>{t("importFiles")}</Button>;
}
```

| `status`  | Meaning                                           | Show                                                     |
| --------- | ------------------------------------------------- | -------------------------------------------------------- |
| `on`      | The feature is available                          | The feature                                              |
| `off`     | It is off in this demo                            | `FeatureOffInDemo` in place of the button, form or page  |
| `unknown` | The platform did not say it when the page started | The feature; the service decides, and refuses if it must |

`FeatureOffInDemo` explains in English or German that the feature is off and links to "Talk to us" when the installation
names an address (`contactUrl`). Without one it shows only the explanation. `variant="page"`, the default, stands in place of
a page or form, `inline` in place of a button.

`onContact` reports that somebody opened "Talk to us" and at which feature. It is absent unless the installation switched the report on
(`shouldReportContact`), and then nothing is sent. The link does not wait for it and works when the report
fails. The platform turns it into the event `platform.demo.contact_requested` with `feature` as its only data: no user, not even an
ID. Only internal subscribers of the installation receive it, and what they do with it is up to them.

The host reads the state once, with the session. The module's slug is added by `useFeature`, so two products may use the
same name.

### 4. Test all three cases

A service, against the fake platform of `@fundusstack/testing-sdk`:

```gherkin
Scenario: A demo cannot import files
  Given the organization "acme" is a demo
  When "alice" calls POST "/api/notes/v1/imports" on "notes"
  Then the response status is 403
  And the response value "/errors/0/code" is "feature_off_in_demo"

Scenario: Nobody imports files while the platform does not say whether it is a demo
  Given the platform does not say whether the organization "acme" is a demo
  When "alice" calls POST "/api/notes/v1/imports" on "notes"
  Then the response status is 503
  And the response value "/errors/0/code" is "demo_mode_unknown"
```

Without one of these steps an organization is no demo. In code: `fakePlatform.setDemoMode({ tenantId, mode })`.

A module, in a story or test:

```tsx
export const NotebooksInDemo: Story = {
  render: () => (
    <ModuleRouteStory
      module={module}
      path="/notebooks"
      permissions={["notes.use", "notes.manage"]}
      demoMode={{
        status: "active",
        offFeatures: ["notes.import_files"],
        contactUrl: "https://example.com/contact",
      }}
    />
  ),
};
```

`demoMode` is an argument of `createTestPlatform`, `TestPlatformProvider`, `ModuleRouteStory` and `PluginStory`:
`{ status: "inactive" }` by default, or `{ status: "unknown" }`.

## Where the state comes from

`GET /api/platform/v1/organization/demo-mode` (`getDemoMode`, `x-fundus-permission: self`) answers for the tenant of the
caller's JWT, and nothing else in the request has a say:

| Attribute           | Content                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| `isActive`          | `true` for a tenant marked as a demo, from the end of its filling on; `false` for every other tenant           |
| `offFeatures`       | `<slug>.<name>` of every feature that the platform and the installed products declare; empty unless `isActive` |
| `contactUrl`        | `platform.demos.contactUrl` of the configuration; absent without it or unless `isActive`                       |
| `isContactReported` | `true` if `platform.demos.shouldReportContact` is and the mode is active; else absent                          |
| `handedOverAt`      | When the demo was handed over; one an operator created counts from its creation. Never changes                 |
| `peopleCount`       | How many real people ever got an account in the demo, deleted ones included, invented ones not. Never falls    |

`handedOverAt` and `peopleCount` are for a service that treats a demo differently after a time or a number of people. Read them
with `demoMode.get()` of the platform client. Both are absent unless `isActive`, and when the platform does not know them: for a
demo older than these attributes, or a platform that does not have them yet. **Absent means unknown, not zero**, so decide what is
safe then. `handedOverAt` is also absent in the seconds between the end of the filling and the hand-over. Somebody who is deleted
and comes back counts again, because the platform keeps only a number. In tests:

```gherkin
Given the organization "acme" is a demo that was handed over 28 days ago and has had 10 people
Given the organization "acme" is a demo
Given the platform does not say whether the organization "acme" is a demo
```

After the second step the platform knows neither value. In code: `setDemoMode({ tenantId, mode: "active", handedOverAt, peopleCount })`.

The features come from the manifests of the products of the installation. Customer services and customer modules cannot
declare any.

```yaml
platform:
  demos:
    contactUrl: https://example.com/contact # or mailto:sales@example.com
    shouldReportContact: true # false by default
```

The platform declares its own features in `DEMO_FEATURES` of `apps/service-platform`. Its operations refuse them with
`assertFeature` in the transaction of their change, which reads the tenant's row instead of asking. They are webhooks,
secret sources, identity providers, customer services, customer modules and stored secrets; the operations are listed in
[its README](../apps/service-platform/README.md). Where a module offers to store a secret, `SecretField` shows the
explanation by itself.
