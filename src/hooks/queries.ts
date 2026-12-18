import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Client, Opportunity, Stage } from '@/lib/api';

export const useSellers = () => useQuery({ queryKey: ['sellers'], queryFn: () => api.getSellers() });
export const useDashboard = () => useQuery({ queryKey: ['dashboard'], queryFn: () => api.getDashboard() });
export const useClients = (search?: string) =>
  useQuery({ queryKey: ['clients', search ?? ''], queryFn: () => api.getClients(search) });
export const useOpportunities = () =>
  useQuery({ queryKey: ['opportunities'], queryFn: () => api.getOpportunities() });

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ['dashboard'] });
    qc.invalidateQueries({ queryKey: ['opportunities'] });
    qc.invalidateQueries({ queryKey: ['clients'] });
  };
}

export function useClientMutations() {
  const inv = useInvalidate();
  return {
    create: useMutation({ mutationFn: (dto: Omit<Client, 'id'>) => api.createClient(dto), onSuccess: inv }),
    update: useMutation({ mutationFn: ({ id, dto }: { id: string; dto: Partial<Client> }) => api.updateClient(id, dto), onSuccess: inv }),
    remove: useMutation({ mutationFn: (id: string) => api.deleteClient(id), onSuccess: inv }),
  };
}

export function useOpportunityMutations() {
  const inv = useInvalidate();
  return {
    create: useMutation({ mutationFn: (dto: Omit<Opportunity, 'id' | 'createdAt'>) => api.createOpportunity(dto), onSuccess: inv }),
    update: useMutation({ mutationFn: ({ id, dto }: { id: string; dto: Partial<Opportunity> }) => api.updateOpportunity(id, dto), onSuccess: inv }),
    move: useMutation({ mutationFn: ({ id, stage }: { id: string; stage: Stage }) => api.moveOpportunity(id, stage), onSuccess: inv }),
    remove: useMutation({ mutationFn: (id: string) => api.deleteOpportunity(id), onSuccess: inv }),
  };
}
