import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";

/**
 * The first step of the sign-in while the address's sign-in methods are read: a single sign-on button, the divider and
 * the email address with its button.
 *
 * @returns The placeholders.
 */
export function SignInSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-3 w-10 self-center" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-11 w-full" />
      </div>
      <Skeleton className="h-11 w-full" />
    </div>
  );
}
