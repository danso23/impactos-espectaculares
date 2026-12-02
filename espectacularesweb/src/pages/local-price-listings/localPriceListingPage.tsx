import * as React from "react"
import { MapPin } from "lucide-react"
import { toast } from "sonner"
import { Can } from "@/components/auth/Can"
import { DataTable } from "@/components/generic/data-table"
import { DeleteConfirmDialog } from "@/components/generic/delete-confirm-dialog"
import { ExcelExportButton } from "@/components/generic/excel-export-button"
import { ListingPanel } from "@/components/generic/listing-panel"
import { ModuleHeader } from "@/components/generic/module-header"
import { Filter } from "@/components/generic/filter"
import { countFilterValues, EMPTY_FILTER_VALUES, filterText } from "@/lib/filterValues"
import { useDeleteLocalPriceListing, useCreateLocalPriceListing, useLocalPriceListings, useUpdateLocalPriceListing } from "@/lib/hooks/localPriceListingHook"
import { fetchAllPages } from "@/lib/fetchAllPages"
import { getLocalPriceListings } from "@/lib/services/localPriceListingService"
import type { LocalPriceListing, LocalPriceListingForm } from "@/types/LocalPriceListing"
import type { FilterValues } from "@/types/Filter"
import { LocalPriceListingForm as ListingForm } from "./localPriceListingForm"
import { useLocalPriceListingTable } from "./localPriceListingTable"

export default function LocalPriceListingPage() {
  const createMutation = useCreateLocalPriceListing(), updateMutation = useUpdateLocalPriceListing(), deleteMutation = useDeleteLocalPriceListing()
  const [page, setPage] = React.useState(1), [searchInput, setSearchInput] = React.useState(""), [search, setSearch] = React.useState("")
  const [filters, setFilters] = React.useState<FilterValues>(EMPTY_FILTER_VALUES)
  const [editing, setEditing] = React.useState<LocalPriceListing | null>(null), [editOpen, setEditOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState<LocalPriceListing | null>(null), [deleteOpen, setDeleteOpen] = React.useState(false)
  React.useEffect(() => { const timeout = window.setTimeout(() => { setSearch(searchInput); setPage(1) }, 350); return () => window.clearTimeout(timeout) }, [searchInput])
  const params = React.useMemo(() => ({
    page,
    per_page: 10,
    q: search || undefined,
    type: filterText(filters, "type"),
    view: filterText(filters, "view"),
    has_lights: filters.checks.lum === undefined ? undefined : filters.checks.lum ? 1 : 0,
    monthly_rent_from: filterText(filters, "monthly_rent_from"),
    monthly_rent_to: filterText(filters, "monthly_rent_to"),
  }), [filters, page, search])
  const query = useLocalPriceListings(params), records = query.data?.data ?? [], meta = query.data?.meta
  const columns = useLocalPriceListingTable({ onEdit: (row) => { setEditing(row); setEditOpen(true) }, onDelete: (row) => { setDeleting(row); setDeleteOpen(true) } })
  const create = async (payload: LocalPriceListingForm) => { try { await createMutation.mutateAsync(payload); toast.success("Cartelera local creada correctamente") } catch (error) { toast.error("No se pudo crear", { description: error instanceof Error ? error.message : undefined }); throw error } }
  const update = async (payload: LocalPriceListingForm) => { if (!editing) return; try { await updateMutation.mutateAsync({ id: editing.id, payload }); toast.success("Cartelera local actualizada correctamente") } catch (error) { toast.error("No se pudo actualizar", { description: error instanceof Error ? error.message : undefined }); throw error } }
  const remove = async () => { if (!deleting) return; try { await deleteMutation.mutateAsync(deleting.id); toast.success("Cartelera local eliminada correctamente"); setDeleteOpen(false) } catch (error) { toast.error("No se pudo eliminar", { description: error instanceof Error ? error.message : undefined }) } finally { setDeleting(null) } }

  return <div className="mx-auto max-w-7xl space-y-5 sm:space-y-8 animate-in fade-in duration-500">
    <ModuleHeader title="Inventario de lonas" badge="Inventario" description="Registra y administra las lonas disponibles en almacén." icon={MapPin} actions={<Can permission="spaces.edit"><ListingForm isSubmitting={createMutation.isPending} onSubmit={create} /></Can>} />
    <ListingPanel title="Lonas registradas" description="Busca por número, ubicación, tipo, vista o coordenadas." searchValue={searchInput} onSearchChange={setSearchInput} searchPlaceholder="Buscar lona..." activeFilters={countFilterValues(filters)} filters={<Filter hideHeader defaultOpen enableDateRange={false} initialValues={filters} textFields={[{ key: "type", label: "Tipo", placeholder: "Cualquier tipo" }, { key: "view", label: "Vista", placeholder: "Cualquier vista" }, { key: "monthly_rent_from", label: "Renta mensual desde", placeholder: "Ej. 10000" }, { key: "monthly_rent_to", label: "Renta mensual hasta", placeholder: "Ej. 15000" }]} checkboxes={[{ key: "lum", label: "Con iluminación" }]} onApply={(values) => { setFilters(values); setPage(1) }} onReset={() => { setFilters(EMPTY_FILTER_VALUES); setPage(1) }} applyOnReset />} exports={<ExcelExportButton columns={columns} data={records} filename="inventario-lonas" disabled={query.isFetching} fetchAll={() => fetchAllPages((nextPage, size) => getLocalPriceListings({ ...params, page: nextPage, per_page: size }))} />}>
      <DataTable columns={columns} data={records} enableSearch={false} enableExport={false} pageSize={10} enablePagination manualPagination pageIndex={(meta?.page ?? page) - 1} pageCount={meta?.totalPages ?? 1} onPageChange={(index) => setPage(index + 1)} isLoading={query.isFetching} />
    </ListingPanel>
    <ListingForm editRecord={editing} isSubmitting={updateMutation.isPending} onSubmit={update} open={editOpen} onOpenChange={(open) => { setEditOpen(open); if (!open) setEditing(null) }} showTrigger={false} />
    <DeleteConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={remove} itemName={deleting?.listing_number} loading={deleteMutation.isPending} />
  </div>
}
