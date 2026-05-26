import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { HearingEvent } from '../backend';

export function useGetHearingsForCase(caseId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<HearingEvent[]>({
    queryKey: ['hearings', caseId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHearingsForCase(caseId);
    },
    enabled: !!actor && !actorFetching && !!caseId,
  });
}

export function useAddHearingEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (event: HearingEvent) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addHearingEvent(event);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['hearings', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
    },
  });
}

export function useUpdateHearingEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (event: HearingEvent) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateHearingEvent(event);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['hearings', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
    },
  });
}

export function useDeleteHearingEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (eventId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteHearingEvent(eventId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hearings'] });
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}
