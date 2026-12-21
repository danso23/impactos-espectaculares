import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { tokenStore } from "@/lib/auth"
import { createZone, deleteZone, getZones, updateZone } from "@/lib/services/zoneService"
import type { QueryParams } from "@/types/QueryParam"
import type { ZoneFormValues } from "@/types/Zone"

export function useZones(params: QueryParams = {}) {
  const key = React.useMemo(() => JSON.stringify(params), [params])
  return useQuery({ queryKey: ["zones", key], queryFn: () => getZones(params), enabled: !!tokenStore.getAccess(), staleTime: 30_000, placeholderData: (previous) => previous })
}

function useRefreshZones() { const client = useQueryClient(); return () => client.invalidateQueries({ queryKey: ["zones"] }) }
export function useCreateZone() { const refresh = useRefreshZones(); return useMutation({ mutationFn: createZone, onSuccess: refresh }) }
export function useUpdateZone() { const refresh = useRefreshZones(); return useMutation({ mutationFn: ({ id, payload }: { id: number; payload: Partial<ZoneFormValues> }) => updateZone(id, payload), onSuccess: refresh }) }
export function useDeleteZone() { const refresh = useRefreshZones(); return useMutation({ mutationFn: deleteZone, onSuccess: refresh }) }
