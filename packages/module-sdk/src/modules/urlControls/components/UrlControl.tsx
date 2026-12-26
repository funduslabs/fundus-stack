import { type ChangeEvent, type JSX, useImperativeHandle, useRef } from "react";
import { Input } from "../../components/components/Input.tsx";
import type { IUrlControlProps } from "../interfaces/IUrlControlProps.ts";
import { UrlAddressPicker } from "./UrlAddressPicker.tsx";
import { UrlSourceSwitch } from "./UrlSourceSwitch.tsx";

/**
 * The form control of a URL: an input for a custom URL and, with `sources`,
 * a switch to the addresses of a source, whose URL is shown read-only.
 * Inside a `Field`, the label, the help text and the error belong to what the
 * user fills in. Presentational: the product loads the sources and decides
 * which of them the URL comes from.
 *
 * @param props See {@link IUrlControlProps}.
 * @returns The switch, if there is a source, and the input or the list of addresses.
 */
export function UrlControl(props: IUrlControlProps): JSX.Element {
  const { ref, value, onValueChange, sources = [], sourceId = null, placeholder, disabled, required } = props;
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLButtonElement>(null);
  useImperativeHandle<HTMLElement | null, HTMLElement | null>(ref, () => picker.current ?? input.current);
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onValueChange(event.target.value);
  }
  return (
    <div data-slot="url-control" className="flex min-w-0 flex-col gap-2">
      {sources.length > 0 && (
        <UrlSourceSwitch
          sources={sources}
          sourceId={sourceId}
          onSourceChange={props.onSourceChange}
          disabled={disabled}
        />
      )}
      {sourceId === null ? (
        <Input
          ref={input}
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          value={value}
          onChange={handleChange}
        />
      ) : (
        <UrlAddressPicker {...props} ref={picker} />
      )}
    </div>
  );
}
