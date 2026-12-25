import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TOUR_CHOICE_PATH } from "../constants/TOUR_CHOICE_PATH.ts";
import type { ITourChoice } from "../interfaces/ITourChoice.ts";
import type { ITourChoiceState } from "../interfaces/ITourChoiceState.ts";
import type { IUseTourChoiceResult } from "../interfaces/IUseTourChoiceResult.ts";
import { readDocument } from "../services/readDocument.ts";
import { saveTourChoice } from "../services/saveTourChoice.ts";
import { useHost } from "./useHost.ts";
import { useModuleTours } from "./useModuleTours.ts";
import { useScopedQueryKey } from "./useScopedQueryKey.ts";

/**
 * Whether the user still has to be asked for a tour, read once per page and
 * only where a tour is offered. An answer counts for the page at once. When
 * it cannot be stored, nobody is bothered: the question comes again at the
 * next visit.
 *
 * @returns The state and the function that stores an answer.
 */
export function useTourChoice(): IUseTourChoiceResult {
  const { fetch } = useHost();
  const queryClient = useQueryClient();
  const queryKey = useScopedQueryKey()("tour-choice");
  const isOffered = useModuleTours().length > 0;
  const { data: state } = useQuery({
    queryKey,
    queryFn: async ({ signal }) =>
      (await readDocument<ITourChoiceState>(fetch, TOUR_CHOICE_PATH, signal)).data.attributes,
    enabled: isOffered,
    // Reading it again would ask again after an answer that could not be stored.
    staleTime: Infinity,
    gcTime: Infinity,
  });
  const { mutate } = useMutation({
    // One after the other, so each reads the `ETag` the one before left.
    scope: { id: "tour-choice" },
    mutationFn: (choice: ITourChoice) => saveTourChoice(fetch, choice),
  });
  return {
    state,
    answer(choice) {
      queryClient.setQueryData<ITourChoiceState>(queryKey, { isAsked: false, choice });
      mutate(choice);
    },
  };
}
