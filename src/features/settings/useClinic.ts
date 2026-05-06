import { useQuery } from '@tanstack/react-query';
import { clinicService } from './clinicApi';

export function useClinic() {
  return useQuery({
    queryKey: ['clinic-settings'],
    queryFn: clinicService.get,
    staleTime: 5 * 60_000,
  });
}
