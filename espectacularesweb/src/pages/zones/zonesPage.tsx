import * as React from "react"
import { MapPinned, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Can } from "@/components/auth/Can"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { ModuleHeader } from "@/components/generic/module-header"
import { useCreateZone, useDeleteZone, useUpdateZone, useZones } from "@/lib/hooks/zoneHook"
import type { Zone, ZoneFormValues } from "@/types/Zone"

const EMPTY: ZoneFormValues = { name: "", is_active: true }

function ZoneDialog({ record, open, onOpenChange }: { record?: Zone; open: boolean; onOpenChange: (value: boolean) => void }) {
  const create = useCreateZone(), update = useUpdateZone()
  const [form, setForm] = React.useState<ZoneFormValues>(EMPTY)
  React.useEffect(() => { if (open) setForm(record ? { name: record.name, is_active: record.is_active } : EMPTY) }, [open, record])
  const save = async (event: React.FormEvent) => { event.preventDefault(); try { if (record) await update.mutateAsync({ id: record.id, payload: form }); else await create.mutateAsync(form); toast.success(record ? "Zona actualizada" : "Zona creada"); onOpenChange(false) } catch (error) { toast.error("No se pudo guardar la zona", { description: error instanceof Error ? error.message : undefined }) } }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>{record ? "Editar zona" : "Nueva zona"}</DialogTitle></DialogHeader><form onSubmit={save} className="space-y-4"><div className="space-y-2"><Label>Zona *</Label><Input value={form.name} onChange={(event) => setForm((old) => ({ ...old, name: event.target.value }))} placeholder="Ej. Norte" required /></div><div className="flex items-center justify-between rounded-xl border p-3"><span className="text-sm font-medium">Activa</span><Switch checked={form.is_active} onCheckedChange={(value) => setForm((old) => ({ ...old, is_active: value }))} /></div><DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button type="submit" disabled={create.isPending || update.isPending}>Guardar</Button></DialogFooter></form></DialogContent></Dialog>
}

export default function ZonesPage() {
  const [query, setQuery] = React.useState(""), [draftOpen, setDraftOpen] = React.useState(false), [editing, setEditing] = React.useState<Zone | undefined>()
  const zonesQuery = useZones({ q: query || undefined, per_page: 100 })
  const remove = useDeleteZone()
  const zones = zonesQuery.data?.data ?? []
  const deleteZone = async (zone: Zone) => { if (!window.confirm(`¿Eliminar la zona ${zone.name}?`)) return; try { const result = await remove.mutateAsync(zone.id); toast.success(result.message || "Zona eliminada") } catch (error) { toast.error("No se pudo eliminar la zona", { description: error instanceof Error ? error.message : undefined }) } }
  return <div className="mx-auto max-w-5xl space-y-6"><ModuleHeader title="Zonas" badge="Catálogo geográfico" description="Administra las zonas disponibles para asignarlas a los espacios." icon={MapPinned} actions={<Can permission="spaces.edit"><Button onClick={() => { setEditing(undefined); setDraftOpen(true) }}><Plus className="mr-2 h-4 w-4" />Nueva zona</Button></Can>} /><div className="rounded-2xl border bg-white p-4"><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar zona..." /><div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead className="border-b text-left text-muted-foreground"><tr><th className="p-3">Zona</th><th className="p-3">Estatus</th><th className="p-3" /></tr></thead><tbody>{zones.map((zone) => <tr key={zone.id} className="border-b last:border-0"><td className="p-3 font-medium">{zone.name}</td><td className="p-3">{zone.is_active ? "Activa" : "Inactiva"}</td><td className="p-3 text-right"><Can permission="spaces.edit"><Button size="icon" variant="ghost" onClick={() => { setEditing(zone); setDraftOpen(true) }}><Pencil className="h-4 w-4" /></Button></Can><Can permission="spaces.delete"><Button size="icon" variant="ghost" onClick={() => void deleteZone(zone)}><Trash2 className="h-4 w-4 text-rose-600" /></Button></Can></td></tr>)}{!zonesQuery.isLoading && zones.length === 0 ? <tr><td colSpan={3} className="p-8 text-center text-muted-foreground">No hay zonas registradas.</td></tr> : null}</tbody></table></div></div><ZoneDialog record={editing} open={draftOpen} onOpenChange={(open) => { setDraftOpen(open); if (!open) setEditing(undefined) }} /></div>
}
