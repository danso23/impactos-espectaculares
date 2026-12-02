import * as React from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { LocalPriceListing, LocalPriceListingForm } from "@/types/LocalPriceListing"

const EMPTY: LocalPriceListingForm = { listing_number: "", location: "", type: "", subtype: "", view: "", has_lights: false, width_m: null, height_m: null, monthly_rent: null, coordinates: "", client_name: "", ad_number: "", measure: "", campaign: "", received_at: "", image: null }

type Props = { editRecord?: LocalPriceListing | null; isSubmitting: boolean; onSubmit: (payload: LocalPriceListingForm) => Promise<void>; open?: boolean; onOpenChange?: (open: boolean) => void; showTrigger?: boolean }

export function LocalPriceListingForm({ editRecord, isSubmitting, onSubmit, open: controlledOpen, onOpenChange, showTrigger = true }: Props) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const [form, setForm] = React.useState<LocalPriceListingForm>(EMPTY)
  const open = controlledOpen ?? internalOpen, setOpen = onOpenChange ?? setInternalOpen
  React.useEffect(() => { if (open) setForm(editRecord ? { ...EMPTY, ...editRecord, image: null } : EMPTY) }, [editRecord, open])
  const update = <K extends keyof LocalPriceListingForm>(key: K, value: LocalPriceListingForm[K]) => setForm((current) => ({ ...current, [key]: value }))
  const submit = async (event: React.FormEvent) => { event.preventDefault(); await onSubmit(form); setOpen(false) }

  return <Dialog open={open} onOpenChange={setOpen}>
    {showTrigger ? <DialogTrigger asChild><Button className="rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-6 text-white"><Plus className="mr-2 h-5 w-5" />Agregar cartelera</Button></DialogTrigger> : null}
    <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-2xl overflow-y-auto">
      <DialogHeader><DialogTitle>{editRecord ? "Editar cartelera local" : "Nueva cartelera local"}</DialogTitle><DialogDescription>Registra la información de la lista de precios locales.</DialogDescription></DialogHeader>
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label>No.</Label><Input value={form.listing_number} onChange={(event) => update("listing_number", event.target.value)} placeholder="Ej. 1L" /></div>
          <div className="space-y-2"><Label>Tipo</Label><Select value={form.type || "__none__"} onValueChange={(value) => { const type = value === "__none__" ? "" : value; setForm((current) => ({ ...current, type, subtype: type === "Espectacular" ? current.subtype : "" })) }}><SelectTrigger><SelectValue placeholder="Selecciona tipo" /></SelectTrigger><SelectContent><SelectItem value="__none__">Selecciona tipo</SelectItem><SelectItem value="Espectacular">Espectacular</SelectItem><SelectItem value="Pantalla">Pantalla</SelectItem><SelectItem value="Valla móvil">Valla móvil</SelectItem></SelectContent></Select></div>
          {form.type === "Espectacular" ? <div className="space-y-2"><Label>Subtipo</Label><Select value={form.subtype || "__none__"} onValueChange={(value) => update("subtype", value === "__none__" ? "" : value)}><SelectTrigger><SelectValue placeholder="Selecciona subtipo" /></SelectTrigger><SelectContent><SelectItem value="__none__">Selecciona subtipo</SelectItem><SelectItem value="Cartelera">Cartelera</SelectItem><SelectItem value="Unipolar">Unipolar</SelectItem></SelectContent></Select></div> : null}
          <div className="space-y-2 sm:col-span-2"><Label>Ubicación</Label><Input value={form.location} onChange={(event) => update("location", event.target.value)} /></div>
          <div className="space-y-2"><Label>Vista</Label><Input list="local-views" value={form.view ?? ""} onChange={(event) => update("view", event.target.value)} placeholder="Natural o cruzada" /><datalist id="local-views"><option value="Natural" /><option value="Cruzada" /></datalist></div>
          <div className="space-y-2"><Label>Iluminación</Label><Select value={form.has_lights ? "yes" : "no"} onValueChange={(value) => update("has_lights", value === "yes")}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="yes">Sí</SelectItem><SelectItem value="no">No</SelectItem></SelectContent></Select></div>
          <div className="space-y-2"><Label>Ancho (m)</Label><Input inputMode="decimal" value={form.width_m ?? ""} onChange={(event) => update("width_m", event.target.value === "" ? null : Number(event.target.value))} /></div>
          <div className="space-y-2"><Label>Alto (m)</Label><Input inputMode="decimal" value={form.height_m ?? ""} onChange={(event) => update("height_m", event.target.value === "" ? null : Number(event.target.value))} /></div>
          <div className="space-y-2"><Label>Renta mensual</Label><Input inputMode="decimal" value={form.monthly_rent ?? ""} onChange={(event) => update("monthly_rent", event.target.value === "" ? null : Number(event.target.value))} /></div>
          <div className="space-y-2"><Label>Coordenadas</Label><Input value={form.coordinates ?? ""} onChange={(event) => update("coordinates", event.target.value)} placeholder="20.9959703, -89.5775965" /></div>
          <div className="space-y-2"><Label>Nombre del cliente</Label><Input value={form.client_name ?? ""} onChange={(event) => update("client_name", event.target.value)} /></div>
          <div className="space-y-2"><Label>Número de anuncio</Label><Input value={form.ad_number ?? ""} onChange={(event) => update("ad_number", event.target.value)} /></div>
          <div className="space-y-2"><Label>Medida</Label><Input value={form.measure ?? ""} onChange={(event) => update("measure", event.target.value)} /></div>
          <div className="space-y-2"><Label>Campaña</Label><Input value={form.campaign ?? ""} onChange={(event) => update("campaign", event.target.value)} /></div>
          <div className="space-y-2"><Label>Fecha de ingreso al almacén</Label><Input type="date" value={form.received_at ?? ""} onChange={(event) => update("received_at", event.target.value)} /></div>
          <div className="space-y-2"><Label>Imagen (una sola)</Label><Input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => update("image", event.target.files?.[0] ?? null)} /></div>
        </div>
        <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Guardando..." : "Guardar"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
}
