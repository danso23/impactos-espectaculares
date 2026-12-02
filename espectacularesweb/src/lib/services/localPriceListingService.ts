import { apiFetch } from "@/lib/services/clientService"
import type { QueryParams } from "@/types/QueryParam"
import type { LocalPriceListingForm, LocalPriceListingResponse, LocalPriceListingsResponse } from "@/types/LocalPriceListing"

function queryString(params?: QueryParams) {
  if (!params) return ""
  const values = Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")
  return values.length ? `?${new URLSearchParams(values.map(([key, value]) => [key, String(value)])).toString()}` : ""
}

export const getLocalPriceListings = (params?: QueryParams) => apiFetch<LocalPriceListingsResponse>(`/api/local-price-listings${queryString(params)}`)
function formData(payload: LocalPriceListingForm) {
  const body = new FormData()
  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return
    body.append(key, typeof value === "boolean" ? (value ? "1" : "0") : value as string | Blob)
  })
  return body
}
export const createLocalPriceListing = (payload: LocalPriceListingForm) => apiFetch<LocalPriceListingResponse>("/api/local-price-listings", { method: "POST", body: formData(payload) })
export const updateLocalPriceListing = (id: number, payload: LocalPriceListingForm) => {
  const body = formData(payload)
  // PHP procesa correctamente archivos multipart vía POST; el método se sobreescribe a PUT.
  body.append("_method", "PUT")
  return apiFetch<LocalPriceListingResponse>(`/api/local-price-listings/${id}`, { method: "POST", body })
}
export const deleteLocalPriceListing = (id: number) => apiFetch<{ message: string }>(`/api/local-price-listings/${id}`, { method: "DELETE" })
