import type { JSX, MouseEvent } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDemoContactLinkProps } from "../interfaces/IDemoContactLinkProps.ts";
import { Button } from "./Button.tsx";

/**
 * The link "Talk to us" of `FeatureOffInDemo`. It says when somebody opens
 * it and does not wait for whoever listens.
 *
 * @param props See {@link IDemoContactLinkProps}.
 * @returns The link, as a button.
 */
export function DemoContactLink({ url, onOpen, size }: IDemoContactLinkProps): JSX.Element {
  const t = useUiTranslation();
  const handleClick = (): void => onOpen?.();
  // The middle button opens the link too, but as `auxclick`, like the right one, which only opens a menu.
  const handleAuxClick = (event: MouseEvent): void => {
    if (event.button === 1) onOpen?.();
  };
  return (
    <Button asChild size={size}>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        onAuxClick={handleAuxClick}
      >
        {t.fixed("featureOffInDemo.contact")}
      </a>
    </Button>
  );
}
