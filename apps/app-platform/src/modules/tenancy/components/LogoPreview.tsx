import type { JSX } from "react";
import type { ILogoPreviewProps } from "../interfaces/ILogoPreviewProps.ts";
import { LogoInNavigation } from "./LogoInNavigation.tsx";

/**
 * A logo as the navigation shows it, in both themes: side by side where
 * there is room. The browser shows it as an image, in which nothing of an
 * SVG runs or loads.
 *
 * @param props The logo and what the pictures show.
 * @returns The two pictures of the navigation.
 */
export function LogoPreview({ file, label }: ILogoPreviewProps): JSX.Element {
  return (
    <figure className="@container flex w-full flex-col gap-3">
      <figcaption className="text-base font-medium">{label}</figcaption>
      <div className="grid gap-3 @xl:grid-cols-2">
        <LogoInNavigation file={file} theme="light" />
        <LogoInNavigation file={file} theme="dark" />
      </div>
    </figure>
  );
}
