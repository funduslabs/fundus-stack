import { useNavigate } from "@tanstack/react-router";
import type { ITour } from "../interfaces/ITour.ts";
import { useHost } from "./useHost.ts";
import { useModuleTours } from "./useModuleTours.ts";
import { useTourChoice } from "./useTourChoice.ts";

/**
 * The tours the user can start, for the question on the home page, the user
 * menu and the command menu. A start opens the page of the module; for
 * whoever was asked for a tour it is also their answer.
 *
 * @returns The tours, in the order of their plugins; none outside of a demo.
 */
export function useTours(): readonly ITour[] {
  const { i18n } = useHost();
  const navigate = useNavigate();
  const { state, answer } = useTourChoice();
  const wasAsked = state !== undefined && (state.isAsked || state.choice !== undefined);
  return useModuleTours().map(({ key, module, meta }) => ({
    key,
    title: i18n.pick(meta.title),
    description: i18n.pick(meta.description),
    moduleName: module.name,
    start() {
      if (wasAsked && state.choice !== "tour") answer("tour");
      void navigate({
        to: `/${module.slug}${meta.path}`,
        ...(meta.action === undefined ? {} : { search: { action: meta.action } }),
      });
    },
  }));
}
