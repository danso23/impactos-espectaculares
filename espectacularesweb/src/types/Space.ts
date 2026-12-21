// Para el DataTable cuando se le da click
export type Space = {
  id: number;
  ground_property_id?: number | null;
  title: string;
  zone_id?: number | null;
  zone?: { id: number; name: string } | null;
  price?: number;
  coords: { lat: number; lng: number };
  status: "Disponible" | "Bloqueado" | "Ocupado";
  createdAt: string;
  socioeconomic_level?: string | null;
  // nuevos (opcionales)
  assigned_id?: string | null;
  faces?: number;
  has_lights?: boolean;
  viewType?: "Vista natural" | "Vista cruzada" | string;
  type?: string | null;
  subtype?: string | null;
  width_m?: number;
  height_m?: number;
  description?: string | null;
  comments?: string | null;
  active?: boolean | null;
  is_rotating?: boolean;
  blocked_from?: string | null;
  blocked_until?: string | null;
  is_blocked_now?: boolean | null;
  /** Rentado hoy hasta esta fecha (renta confirmada); null si no está ocupado. */
  occupied_until?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  images?: SpaceImageApi[];
  imageUrls?: string[];
  coverImageUrl?: string | null;
};

export type SpaceImageApi = {
  id: number;
  filename?: string | null;
  path: string;
  is_cover?: boolean;
  position?: number;
  order_index?: number;
  orientation?: "horizontal" | "vertical" | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type SpaceFormValues = {
  active?: boolean;
  is_rotating?: boolean;
  blocked_from?: string;
  blocked_until?: string;
  faces?: number;
  latitude?: number;
  longitude?: number;
  assigned_id?: string;
  title: string;
  zone_id?: number | null;
  price?: number;
  type?: "Espectacular" | "Pantalla" | "Valla movil";
  subtype?: "Cartelera" | "Unipolar";
  width_m?: number;
  height_m?: number;
  description?: string;
  has_lights?: boolean;
  socioeconomic_level?: string;
  viewType?: "Vista natural" | "Vista cruzada" | "Natural/Cruzada";
  images?: File[];
  image_orientations?: Array<"horizontal" | "vertical">;
  image_orientation_updates?: Record<number, "horizontal" | "vertical">;
  comments?: string;
};

export type CreateSpaceInput = {
  title: string;
  zone_id?: number | null;
  description?: string;
  comments?: string;
  latitude?: number;
  longitude?: number;
  price?: number;
  type?: string;
  socioeconomic_level?: string;
  viewType?: "Vista natural" | "Vista cruzada" | "Natural/Cruzada";
  width_m?: number;
  height_m?: number;
  active?: boolean;
  blocked_from?: string;
  blocked_until?: string;
  images?: File[];
};

// PARA DATATABLE
export type SpaceApi = {
  id: number;
  ground_property_id?: number | null;
  title: string;
  zone_id?: number | null;
  zone?: { id: number; name: string } | null;

  type?: string | null;
  subtype?: string | null;
  price?: number | string | null;

  active?: boolean | number | string | null;
  is_rotating?: boolean | number | string | null;
  blocked_from?: string | null;
  blocked_until?: string | null;
  is_blocked_now?: boolean | number | string | null;
  occupied_until?: string | null;
  created_at?: string | null;

  latitude?: number | string | null;
  longitude?: number | string | null;

  assigned_id?: string | null;
  faces?: number | string | null;
  has_lights?: boolean | number | string | null;
  view_type?: string | null;

  socioeconomic_level?: string | null;
  width_m?: number | string | null;
  height_m?: number | string | null;
  description?: string | null;
  comments?: string | null;
  images?: SpaceImageApi[];
};

export type SpaceFormPayload = SpaceFormValues & {
  images: File[];
  remove_image_ids?: number[];
  image_order_ids?: number[];
};
