import { NeverRecord } from "@fundusstack/module-sdk";
import { QuestionQueueProvider } from "@fundusstack/module-sdk/host";
import { AppShell, AppShellBody } from "@fundusstack/module-sdk/components";
import { Outlet } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IShellProps } from "../interfaces/IShellProps.ts";
import { useIsRecordablePage } from "../hooks/useIsRecordablePage.ts";
import { useUnavailableModule } from "../hooks/useUnavailableModule.ts";
import { ProductFocusProvider } from "../providers/ProductFocusProvider.tsx";
import { AreaName } from "./AreaName.tsx";
import { LocalModuleBanner } from "./LocalModuleBanner.tsx";
import { ShellSidebar } from "./ShellSidebar.tsx";
import { ShellTopBar } from "./ShellTopBar.tsx";
import { SignInQuestions } from "./SignInQuestions.tsx";
import { SupportDialog } from "./SupportDialog.tsx";

/**
 * The frame of the console (`AppShell` of `@fundusstack/module-sdk/components`): the banner of
 * the developer's local modules, if the page loaded any; a bar across
 * the whole window with the organization menu and the product switcher
 * on the left, the command menu (⌘K) in its middle and the actions of the
 * layout route (the notifications) and the user menu on the right; the sidebar with the navigation of what the switcher selected,
 * none for a product that could not be loaded; the page of the route, marked as
 * never recorded where `useIsRecordablePage` says so; the
 * dialogs of the layout route (the account) and the one with the help, which open above it; and the questions of modules to the person who signed in.
 *
 * @param props See {@link IShellProps}.
 * @returns The frame.
 */
export function Shell({ actions, dialogs }: IShellProps): JSX.Element {
  // An unavailable module has no pages to navigate: its page fills the whole width.
  const unavailable = useUnavailableModule();
  const isRecordable = useIsRecordablePage();
  return (
    <QuestionQueueProvider>
      <ProductFocusProvider>
        <SignInQuestions />
        <AppShell
          banner={<LocalModuleBanner />}
          sidebar={unavailable ? undefined : <ShellSidebar />}
          navigationTitle={<AreaName />}
          topBar={<ShellTopBar actions={actions} />}
        >
          <AppShellBody>
            {/* Marked as well, since the next page is announced while this one still shows. */}
            <NeverRecord isActive={!isRecordable}>
              <Outlet />
            </NeverRecord>
          </AppShellBody>
        </AppShell>
        {dialogs}
        <SupportDialog />
      </ProductFocusProvider>
    </QuestionQueueProvider>
  );
}
