import type { JSX } from "react";
import { SegmentedControl, SegmentedControlItem } from "../../components/components/SegmentedControl.tsx";
import { useFieldControl } from "../../components/hooks/useFieldControl.ts";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IUrlSourceSwitchProps } from "../interfaces/IUrlSourceSwitchProps.ts";

/** The value of "Custom URL", which no source has as its id. */
const CUSTOM = "";

/**
 * The switch of a `UrlControl` between its sources and a custom URL.
 *
 * @param props See {@link IUrlSourceSwitchProps}.
 * @returns The switch.
 */
export function UrlSourceSwitch(props: IUrlSourceSwitchProps): JSX.Element {
  const { sources, sourceId, onSourceChange } = props;
  const t = useUiTranslation();
  const { disabled = false } = useFieldControl({ disabled: props.disabled });
  function handleValueChange(chosen: string): void {
    onSourceChange?.(chosen === CUSTOM ? null : chosen);
  }
  return (
    <SegmentedControl
      size="sm"
      aria-label={t("urlControl.kind")}
      className="self-start"
      value={sourceId ?? CUSTOM}
      onValueChange={handleValueChange}
      disabled={disabled}
    >
      {sources.map(({ id, title }) => (
        <SegmentedControlItem key={id} value={id}>
          {title}
        </SegmentedControlItem>
      ))}
      <SegmentedControlItem value={CUSTOM}>{t.fixed("urlControl.custom")}</SegmentedControlItem>
    </SegmentedControl>
  );
}
