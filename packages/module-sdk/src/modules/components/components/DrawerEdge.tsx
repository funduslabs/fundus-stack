import type { JSX } from "react";
import { DRAWER_WIDTH } from "../constants/DRAWER_WIDTH.ts";
import { useDrawerResize } from "../hooks/useDrawerResize.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDrawerWidth } from "../interfaces/IDrawerWidth.ts";
import { maxDrawerWidth } from "../services/maxDrawerWidth.ts";

/**
 * The left edge of a `Drawer`, which changes its width. Not on phones, where the drawer fills the screen.
 *
 * @param props The width and what changes it.
 * @returns The edge; a line shows on hover and focus.
 */
export function DrawerEdge(props: IDrawerWidth): JSX.Element {
  const t = useUiTranslation();
  const handlers = useDrawerResize(props);
  return (
    <hr
      {...handlers}
      aria-orientation="vertical"
      aria-label={t("drawer.resize")}
      aria-valuemin={DRAWER_WIDTH.min}
      aria-valuemax={maxDrawerWidth(props.area)}
      aria-valuenow={props.width}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a separator that can be moved is a control
      tabIndex={0}
      className="absolute inset-y-0 -left-1.5 z-1 hidden h-auto w-3 border-0 cursor-col-resize touch-none outline-none after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:transition-colors hover:after:bg-accent focus-visible:after:bg-accent active:after:bg-accent sm:block"
    />
  );
}
