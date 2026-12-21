import * as React from "react"
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table"

/** Selección que puede representar todos los resultados filtrados sin cargarlos en el navegador. */
export function useGlobalTableSelection<T extends { id: number | string }>(data: T[], total: number, scopeKey: string) {
  const [rowSelection, setRowSelectionState] = React.useState<RowSelectionState>({})
  const [allResultsSelected, setAllResultsSelected] = React.useState(false)
  const [excludedIds, setExcludedIds] = React.useState<Set<string>>(() => new Set())
  const [seen, setSeen] = React.useState<Record<string, T>>({})

  React.useEffect(() => {
    setRowSelectionState({})
    setAllResultsSelected(false)
    setExcludedIds(new Set())
  }, [scopeKey])

  React.useEffect(() => {
    if (!data.length) return
    setSeen((current) => {
      if (data.every((record) => current[String(record.id)] === record)) return current
      return { ...current, ...Object.fromEntries(data.map((record) => [String(record.id), record])) }
    })
    if (!allResultsSelected) return
    setRowSelectionState((current) => {
      const currentPageSelection = Object.fromEntries(data.map((record) => [String(record.id), !excludedIds.has(String(record.id))]))
      if (data.every((record) => current[String(record.id)] === currentPageSelection[String(record.id)])) return current
      return { ...current, ...currentPageSelection }
    })
  }, [allResultsSelected, data, excludedIds])

  const setRowSelection = React.useCallback<OnChangeFn<RowSelectionState>>((updater) => {
    setRowSelectionState((current) => {
      const next = typeof updater === "function" ? updater(current) : updater
      if (allResultsSelected) {
        setExcludedIds((previous) => {
          const updated = new Set(previous)
          data.forEach((record) => {
            const id = String(record.id)
            if (next[id]) updated.delete(id)
            else updated.add(id)
          })
          return updated
        })
      }
      return next
    })
  }, [allResultsSelected, data])

  const selectAllResults = React.useCallback(() => {
    setAllResultsSelected(true)
    setExcludedIds(new Set())
    setRowSelectionState(Object.fromEntries(data.map((record) => [String(record.id), true])))
  }, [data])

  const clear = React.useCallback(() => {
    setRowSelectionState({})
    setAllResultsSelected(false)
    setExcludedIds(new Set())
  }, [])

  const selected = React.useMemo(() => Object.entries(rowSelection).filter(([, checked]) => checked).map(([id]) => seen[id]).filter((record): record is T => Boolean(record)), [rowSelection, seen])
  const selectedCount = allResultsSelected ? Math.max(0, total - excludedIds.size) : selected.length
  const getRowId = React.useCallback((record: T) => String(record.id), [])

  return { rowSelection, setRowSelection, selected, selectedCount, allResultsSelected, selectAllResults, clear, getRowId }
}
