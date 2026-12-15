import type { ComponentProps, JSX, ReactNode } from "react";
import { cn } from "../services/cn.ts";

export interface AuthLayoutProps extends Omit<ComponentProps<"main">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Product or customer logo above the card. */
  logo?: ReactNode;
  /** Below the card: legal links, "need help?", version. */
  footer?: ReactNode;
}

/** Full-page layout for sign-in, sign-up, password reset and similar flows. */
export function AuthLayout({
  title,
  description,
  logo,
  footer,
  className,
  children,
  ...props
}: AuthLayoutProps): JSX.Element {
  return (
    <main
      data-slot="auth-layout"
      className={cn(
        "relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden surface-chassis px-4 py-12 text-fg",
        className,
      )}
      {...props}
    >
      <div aria-hidden="true" className="spectrum pointer-events-none absolute inset-x-0 top-0 h-1" />
      <div className="w-full max-w-[26rem]">
        {logo && <div className="mb-6 flex justify-center">{logo}</div>}
        <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
          <div className="mb-6 flex flex-col gap-1 text-center">
            <h1 className="text-xl font-display font-medium tracking-display text-fg">{title}</h1>
            {description && <p className="text-base text-fg-muted">{description}</p>}
          </div>
          {children}
        </div>
        {footer && <div className="mt-6 text-center text-sm text-fg-muted">{footer}</div>}
      </div>
    </main>
  );
}
