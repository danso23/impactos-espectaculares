import { apiFetch } from "@/lib/services/clientService"
import type { QueryParams } from "@/types/QueryParam"
import type { ZoneFormValues, ZoneResponse, ZonesResponse } from "@/types/Zone"

function queryString(params?: QueryParams) {
  if (!params) return ""
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "").map(([key, value]) => [key, String(value)]))
  return query.size ? `?${query}` : ""
}

export const getZones = (params?: QueryParams) => apiFetch<ZonesResponse>(`/api/zones${queryString(params)}`)
export const createZone = (payload: ZoneFormValues) => apiFetch<ZoneResponse>("/api/zones", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
export const updateZone = (id: number, payload: Partial<ZoneFormValues>) => apiFetch<ZoneResponse>(`/api/zones/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
export const deleteZone = (id: number) => apiFetch<{ message: string }>(`/api/zones/${id}`, { method: "DELETE" })
