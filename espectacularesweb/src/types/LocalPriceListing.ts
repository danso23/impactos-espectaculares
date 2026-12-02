import type { ApiListResponse, ApiResponse } from "@/types/Api"

export type LocalPriceListing = {
  id: number
  listing_number: string
  location: string
  type?: string | null
  subtype?: string | null
  view?: string | null
  has_lights: boolean
  width_m?: number | string | null
  height_m?: number | string | null
  monthly_rent?: number | string | null
  coordinates?: string | null
  client_name?: string | null
  ad_number?: string | null
  measure?: string | null
  campaign?: string | null
  received_at?: string | null
  image_path?: string | null
}

export type LocalPriceListingForm = Omit<LocalPriceListing, "id" | "image_path"> & { image?: File | null };
export type LocalPriceListingsResponse = ApiListResponse<LocalPriceListing>
export type LocalPriceListingResponse = ApiResponse<LocalPriceListing>
