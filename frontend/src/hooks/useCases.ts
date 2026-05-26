import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { CourtCase } from '../backend';

export function useGetAllCases() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<CourtCase[]>({
    queryKey: ['cases'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCases();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetCase(caseId: string, options?: { enabled?: boolean }) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<CourtCase | null>({
    queryKey: ['case', caseId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCase(caseId);
    },
    enabled: !!actor && !actorFetching && (options?.enabled !== false),
  });
}

export function useCreateCase() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courtCase: CourtCase) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createCase(courtCase);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}

export function useUpdateCase() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courtCase: CourtCase) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateCase(courtCase);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
    },
  });
}

export function useDeleteCase() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (caseId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteCase(caseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}
