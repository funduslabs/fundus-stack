import { createInstance } from "i18next";
import { useMemo } from "react";
import type { IKeysOf } from "../../components/interfaces/IKeysOf.ts";
import en from "../locales/en/console.json";

/** The namespace of the example console's texts. */
const NAMESPACE = "console";

/**
 * The texts of the example console, i18next resources like a product's own
 * in `locales/en/console.json`. Only Storybook shows the console; it is not
 * part of the published package, and is in English only.
 *
 * @returns The console's `t`.
 */
export function useConsoleText(): (
  key: IKeysOf<typeof en>,
  values?: Readonly<Record<string, string | number>>,
) => string {
  return useMemo(() => {
    const instance = createInstance();
    void instance.init({
      lng: "en",
      ns: [NAMESPACE],
      defaultNS: NAMESPACE,
      resources: { en: { [NAMESPACE]: en } },
      initAsync: false,
      // React escapes when it renders.
      interpolation: { escapeValue: false },
    });
    const t = instance.getFixedT("en", NAMESPACE);
    return (key, values = {}) => t(key, values);
  }, []);
}
