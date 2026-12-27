import { Info } from "lucide-react";
import { type JSX, useId } from "react";
import { useHoverPopover } from "../hooks/useHoverPopover.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IInfoPopoverProps } from "../interfaces/IInfoPopoverProps.ts";
import { IconButton } from "./IconButton.tsx";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover.tsx";

/**
 * An "i" that explains what is next to it, for what most people need not
 * read, and may offer what to do about it. It opens on hover, click, tap
 * and by keyboard. Beside a form control, pass it as `info` of `Field`.
 *
 * @param props See {@link IInfoPopoverProps}.
 * @returns The button and, while open, the panel.
 */
export function InfoPopover(props: IInfoPopoverProps): JSX.Element {
  const { title, children, actions, label, side = "bottom", className } = props;
  const t = useUiTranslation();
  const titleId = useId();
  const { root, hover, onTriggerClick, onAutoFocus } = useHoverPopover();
  return (
    <Popover {...root}>
      <PopoverTrigger asChild onClick={onTriggerClick} {...hover}>
        <IconButton label={label ?? t("infoPopover.label")} icon={<Info />} size="sm" className={className} />
      </PopoverTrigger>
      <PopoverContent
        side={side}
        aria-labelledby={titleId}
        className="flex w-72 gap-3"
        onOpenAutoFocus={onAutoFocus}
        onCloseAutoFocus={onAutoFocus}
        {...hover}
      >
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-info" />
        <div className="flex min-w-0 flex-col gap-1">
          <p id={titleId} className="text-base font-medium">
            {title}
          </p>
          <div className="text-sm text-fg-muted">{children}</div>
          {actions && <div className="mt-2 flex flex-wrap gap-2">{actions}</div>}
        </div>
      </PopoverContent>
    </Popover>
  );
}
