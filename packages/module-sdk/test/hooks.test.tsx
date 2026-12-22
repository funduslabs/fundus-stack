import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { useLanguage, usePlatform, useTheme, useUrlSource } from "@fundusstack/module-sdk";

// How the hooks behave in a page is tested by the module tests of the providers.

describe("the hooks of a module", () => {
  it("fail outside the host or a test provider", () => {
    const Platform = () => usePlatform().module.slug;
    const Language = () => useLanguage();
    const Theme = () => useTheme();
    const Source = () => useUrlSource("https://a.example")?.title;
    expect(() => renderToStaticMarkup(<Source />)).toThrow(/usePlatform\(\) needs the platform/);
    expect(() => renderToStaticMarkup(<Platform />)).toThrow(/usePlatform\(\) needs the platform/);
    expect(() => renderToStaticMarkup(<Language />)).toThrow(/need the platform/);
    expect(() => renderToStaticMarkup(<Theme />)).toThrow(/need the platform/);
  });
});
