import type { ApiListResponse, ApiResponse } from "@/types/Api"

export type Zone = { id: number; name: string; is_active: boolean }
export type ZoneFormValues = { name: string; is_active: boolean }
export type ZonesResponse = ApiListResponse<Zone>
export type ZoneResponse = ApiResponse<Zone>
