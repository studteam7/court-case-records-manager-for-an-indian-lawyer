import { useMutation } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ExportResponse } from '../backend';

export function useExportData() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (): Promise<ExportResponse> => {
      if (!actor) throw new Error('Actor not available');
      return actor.export_();
    },
  });
}
