import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { tokenStore } from "@/lib/auth"
import { createLocalPriceListing, deleteLocalPriceListing, getLocalPriceListings, updateLocalPriceListing } from "@/lib/services/localPriceListingService"
import type { QueryParams } from "@/types/QueryParam"
import type { LocalPriceListingForm } from "@/types/LocalPriceListing"

export function useLocalPriceListings(params: QueryParams) {
  const key = React.useMemo(() => JSON.stringify(params), [params])
  return useQuery({ queryKey: ["local-price-listings", key], queryFn: () => getLocalPriceListings(params), enabled: !!tokenStore.getAccess(), placeholderData: (previous) => previous })
}

function useRefreshListings() {
  const client = useQueryClient()
  return () => client.invalidateQueries({ queryKey: ["local-price-listings"] })
}

export function useCreateLocalPriceListing() { const refresh = useRefreshListings(); return useMutation({ mutationFn: createLocalPriceListing, onSuccess: refresh }) }
export function useUpdateLocalPriceListing() { const refresh = useRefreshListings(); return useMutation({ mutationFn: ({ id, payload }: { id: number; payload: LocalPriceListingForm }) => updateLocalPriceListing(id, payload), onSuccess: refresh }) }
export function useDeleteLocalPriceListing() { const refresh = useRefreshListings(); return useMutation({ mutationFn: deleteLocalPriceListing, onSuccess: refresh }) }
