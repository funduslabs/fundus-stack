import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  type IFeature,
  useFeature,
  useLanguage,
  usePlatform,
  useSupport,
  useTheme,
  useUrlSource,
} from "@fundusstack/module-sdk";
import {
  createPlatformRuntime,
  PlatformProvider,
  PlatformRuntimeProvider,
} from "@fundusstack/module-sdk/host";
import { createTestPlatform, type IDemoModeState, type ITestPlatform } from "@fundusstack/module-sdk/fakes";

// How the hooks behave in a page is tested by the module tests of the providers.

describe("the hooks of a module", () => {
  it("fail outside the host or a test provider", () => {
    const Platform = () => usePlatform().module.slug;
    const Language = () => useLanguage();
    const Theme = () => useTheme();
    const Feature = () => useFeature("import_files").status;
    const Support = () => String(useSupport().isAvailable);
    const Source = () => useUrlSource("https://a.example")?.title;
    expect(() => renderToStaticMarkup(<Source />)).toThrow(/usePlatform\(\) needs the platform/);
    expect(() => renderToStaticMarkup(<Platform />)).toThrow(/usePlatform\(\) needs the platform/);
    expect(() => renderToStaticMarkup(<Language />)).toThrow(/need the platform/);
    expect(() => renderToStaticMarkup(<Feature />)).toThrow(/needs the platform/);
    expect(() => renderToStaticMarkup(<Support />)).toThrow(/need the platform/);
    expect(() => renderToStaticMarkup(<Theme />)).toThrow(/need the platform/);
  });
});

describe("useFeature", () => {
  /** What `useFeature` returns in the module `notes` with this demo mode. */
  function featureWith(demoMode?: IDemoModeState): IFeature | undefined {
    return featureOn(
      createTestPlatform({ module: { slug: "notes" }, ...(demoMode !== undefined && { demoMode }) }),
    );
  }

  /** What `useFeature` returns on a test platform. */
  function featureOn(test: ITestPlatform): IFeature | undefined {
    let feature: IFeature | undefined;
    function Probe() {
      feature = useFeature("import_files");
      return null;
    }
    renderToStaticMarkup(
      <PlatformRuntimeProvider runtime={test.runtime}>
        <PlatformProvider platform={test.platform}>
          <Probe />
        </PlatformProvider>
      </PlatformRuntimeProvider>,
    );
    return feature;
  }

  it("is on for a tenant that is no demo, which a test platform is by default", () => {
    expect(featureWith()).toEqual({ status: "on" });
    expect(featureWith({ status: "inactive" })).toEqual({ status: "on" });
  });

  it("is off in a demo that lists it, with the address of the installation if there is one", () => {
    const offFeatures = ["gateway.connect_servers", "notes.import_files"];
    const contactUrl = "https://example.com/contact";
    expect(featureWith({ status: "active", offFeatures, contactUrl })).toEqual({
      status: "off",
      contactUrl,
    });
    expect(featureWith({ status: "active", offFeatures })).toEqual({ status: "off" });
  });

  it("reports a click on the contact, if the installation wants to know, with the full name of the feature, and drops a report that fails", async () => {
    let answer = (): Response => new Response(null, { status: 201 });
    const test = createTestPlatform({
      module: { slug: "notes" },
      demoMode: { status: "active", offFeatures: ["notes.import_files"], isContactReported: true },
      fetch: async () => answer(),
    });
    const feature = featureOn(test);
    if (feature?.status !== "off" || feature.onContact === undefined) throw new Error("Nothing is reported.");
    feature.onContact();
    await expect.poll(() => test.requests.length).toBe(1);
    const [request] = test.requests;
    expect(request?.method).toBe("POST");
    expect(new URL(request?.url ?? "", "https://a.example").pathname).toBe(
      "/api/platform/v1/organization/demo-contact-requests",
    );
    expect(await request?.clone().json()).toEqual({
      data: { type: "demo-contact-requests", attributes: { feature: "notes.import_files" } },
    });
    answer = () => {
      throw new Error("The platform is down.");
    };
    // A rejection nobody handles would fail the test run.
    expect(feature.onContact()).toBeUndefined();
    await expect.poll(() => test.requests.length).toBe(2);
  });

  it("is on in a demo that lists only others, also one of the same name of another product", () => {
    const offFeatures = ["platform.import_files", "notes.import_files_again"];
    expect(featureWith({ status: "active", offFeatures })).toEqual({ status: "on" });
  });

  it("is unknown when the platform did not say it", () => {
    expect(featureWith({ status: "unknown" })).toEqual({ status: "unknown" });
  });

  it("is unknown in a host that names no demo mode", () => {
    const runtime = createPlatformRuntime({ language: "en", theme: "light" });
    expect(runtime.demoMode).toEqual({ status: "unknown" });
  });
});
