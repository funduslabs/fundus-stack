import { type ComponentProps, type JSX, useMemo } from "react";
import { encode } from "uqr";
import { cn } from "../services/cn.ts";

export interface QrCodeProps extends Omit<ComponentProps<"svg">, "children" | "viewBox" | "role"> {
  /** The text to encode, e.g. an `otpauth://` URI. */
  value: string;
  /** Describes the code for screen readers, e.g. "QR code for your authenticator app". */
  label: string;
}

/**
 * A QR code as an inline SVG. Always dark on white with a quiet zone, so it
 * scans in dark mode too. Rendered from `value` only; nothing is stored.
 */
export function QrCode({ value, label, className, ...props }: QrCodeProps): JSX.Element {
  const { size, path } = useMemo(() => {
    const qr = encode(value, { ecc: "M", border: 4 });
    let d = "";
    qr.data.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark) d += `M${x} ${y}h1v1h-1z`;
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
