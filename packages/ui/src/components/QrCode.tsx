import { type JSX, useMemo } from "react";
import { encode } from "uqr";
import type { IQrCodeProps } from "../interfaces/IQrCodeProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A QR code as an inline SVG. Always dark on white with a quiet zone, so it
 * scans in dark mode too. Rendered from `value` only; nothing is stored.
 *
 * @param props See {@link IQrCodeProps}.
 * @returns The SVG, with `label` as its accessible name.
 */
export function QrCode({ value, label, className, ...props }: IQrCodeProps): JSX.Element {
  const { size, path } = useMemo(() => {
    const qr = encode(value, { ecc: "M", border: 4 });
    let d = "";
    qr.data.forEach((row, y) =>
      row.forEach((isDark, x) => {
        if (isDark) d += `M${x} ${y}h1v1h-1z`;
      }),
    );
    return { size: qr.size, path: d };
  }, [value]);

  return (
    <svg
      data-slot="qr-code"
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={cn("size-44 rounded-md bg-white text-black", className)}
      {...props}
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
}
