import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Eye, Pencil, Trash2 } from "lucide-react"
import { createActionsColumn } from "@/components/generic/create-actions-column"
import { useRoles } from "@/hooks/useRoles"
import type { LocalPriceListing } from "@/types/LocalPriceListing"
import { env } from "@/config/env"

const money = (value?: number | string | null) => value == null ? "—" : new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(Number(value))
const measures = (row: LocalPriceListing) => row.width_m != null && row.height_m != null ? `${row.width_m} × ${row.height_m}` : "—"
const imageUrl = (path?: string | null) => path ? `${env.apiUrl?.replace(/\/$/, "")}/storage/${path.replace(/^\//, "")}` : null

export function useLocalPriceListingTable({ onEdit, onDelete }: { onEdit: (row: LocalPriceListing) => void; onDelete: (row: LocalPriceListing) => void }) {
  const { can } = useRoles()
  return React.useMemo<ColumnDef<LocalPriceListing>[]>(() => {
    const actions = []
    actions.push({ key: "view-image", label: "Ver imagen", icon: <Eye className="h-4 w-4" />, disabled: (row: LocalPriceListing) => !row.image_path, onClick: (row: LocalPriceListing) => { const url = imageUrl(row.image_path); if (url) window.open(url, "_blank", "noopener,noreferrer") } })
    if (can("spaces.edit")) actions.push({ key: "edit", label: "Editar", icon: <Pencil className="h-4 w-4" />, onClick: onEdit })
    if (can("spaces.delete")) actions.push({ key: "delete", label: "Eliminar", icon: <Trash2 className="h-4 w-4" />, variant: "destructive" as const, onClick: onDelete })
    return [
      { accessorKey: "listing_number", header: "No.", meta: { exportLabel: "No." }, cell: ({ row }) => <span className="font-medium">{row.original.listing_number}</span> },
      { accessorKey: "client_name", header: "Cliente", cell: ({ row }) => row.original.client_name || "—" },
      { accessorKey: "ad_number", header: "No. anuncio", cell: ({ row }) => row.original.ad_number || "—" },
      { accessorKey: "measure", header: "Medida", cell: ({ row }) => row.original.measure || "—" },
      { accessorKey: "campaign", header: "Campaña", cell: ({ row }) => row.original.campaign || "—" },
      { accessorKey: "received_at", header: "Ingreso almacén", cell: ({ row }) => row.original.received_at || "—" },
      { accessorKey: "location", header: "Ubicación", meta: { exportLabel: "Ubicación" }, cell: ({ row }) => <span className="block min-w-56 whitespace-normal">{row.original.location}</span> },
      { accessorKey: "type", header: "Tipo", meta: { exportLabel: "Tipo" }, cell: ({ row }) => row.original.type || "—" },
      { accessorKey: "subtype", header: "Subtipo", meta: { exportLabel: "Subtipo" }, cell: ({ row }) => row.original.subtype || "—" },
      { accessorKey: "view", header: "Vista", meta: { exportLabel: "Vista" }, cell: ({ row }) => row.original.view || "—" },
      { accessorKey: "has_lights", header: "Lum.", meta: { exportLabel: "Iluminación", exportValue: (row: LocalPriceListing) => row.has_lights ? "Sí" : "No" }, cell: ({ row }) => row.original.has_lights ? "Sí" : "No" },
      { id: "measures", header: "Medidas (m)", meta: { exportLabel: "Medidas (m)", exportValue: measures }, cell: ({ row }) => measures(row.original) },
      { accessorKey: "monthly_rent", header: "Renta mensual", meta: { exportLabel: "Renta mensual", exportValue: (row: LocalPriceListing) => row.monthly_rent == null ? "" : Number(row.monthly_rent) }, cell: ({ row }) => money(row.original.monthly_rent) },
      { accessorKey: "coordinates", header: "Coordenadas", meta: { exportLabel: "Coordenadas" }, cell: ({ row }) => row.original.coordinates || "—" },
      createActionsColumn<LocalPriceListing>({ actions }),
    ]
  }, [can, onDelete, onEdit])
}
