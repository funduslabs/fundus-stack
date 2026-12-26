import { useState, type JSX } from "react";
import { CodeBlock } from "../../components/components/CodeBlock.tsx";
import { SegmentedControl, SegmentedControlItem } from "../../components/components/SegmentedControl.tsx";
import { CEDAR_POLICY } from "../constants/CEDAR_POLICY.ts";
import { YAML_POLICY } from "../constants/YAML_POLICY.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";

/**
 * The definition of the selected policy in the example console, in Cedar or YAML.
 *
 * @returns The heading with the format switch above the code.
 */
export function PolicyDefinition(): JSX.Element {
  const t = useConsoleText();
  const [format, setFormat] = useState("cedar");
  function handleFormatChange(value: string): void {
    setFormat(value);
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold">{t("console.policiesPage.definition")}</h3>
        <SegmentedControl
          aria-label={t("console.policiesPage.format")}
          size="sm"
          value={format}
          onValueChange={handleFormatChange}
        >
          <SegmentedControlItem value="cedar">{t("console.policiesPage.cedar")}</SegmentedControlItem>
          <SegmentedControlItem value="yaml">{t("console.policiesPage.yaml")}</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <CodeBlock
        code={format === "cedar" ? CEDAR_POLICY : YAML_POLICY}
        copyLabel={t("console.policiesPage.copyPolicy")}
      />
    </div>
  );
}
