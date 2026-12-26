import { Logo } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ILogoPreviewProps } from "../interfaces/ILogoPreviewProps.ts";

/**
 * A chosen file as the logo it would be, on both backgrounds. The browser
 * shows it as an image, in which nothing of an SVG runs or loads.
 *
 * @param props The file.
 * @returns The two logos.
 */
export function LogoPreview({ file }: ILogoPreviewProps): JSX.Element {
  const { name } = useHost().session.tenant;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Logo name={name} src={file} background="light" size="xl" />
      <Logo name={name} src={file} background="dark" size="xl" />
    </div>
  );
}
