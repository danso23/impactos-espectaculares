import ExcelJS from "exceljs"
import { saveAs } from "file-saver"

type ExportColumn = {
  label: string
  id: string
  hyperlink?: boolean
  numberFormat?: string
}

const MIN_COLUMN_WIDTH = 12
const MAX_COLUMN_WIDTH = 40

function excelValue(value: unknown): string | number | boolean {
  if (value === null || value === undefined) return ""
  if (typeof value === "boolean") return value ? "Sí" : "No"
  if (value instanceof Date) return value.toLocaleDateString("es-MX")
  if (typeof value === "object") return JSON.stringify(value)
  return value as string | number
}

/** Descarga las columnas visibles de un listado en formato XLSX. */
export async function exportRowsToExcel<T extends { getValue: (columnId: string) => unknown }>(params: {
  filename: string
  columns: ExportColumn[]
  rows: T[]
}) {
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet("Registros", {
    views: [{ state: "frozen", ySplit: 1 }],
  })

  worksheet.columns = params.columns.map((column, index) => {
    const widestValue = Math.max(
      column.label.length,
      ...params.rows.map((row) => String(excelValue(row.getValue(column.id))).length),
    )
    return {
      key: column.id,
      header: column.label,
      width: Math.min(Math.max(widestValue + 2, MIN_COLUMN_WIDTH), index === 0 ? 20 : MAX_COLUMN_WIDTH),
      style: column.numberFormat ? { numFmt: column.numberFormat } : undefined,
    }
  })

  const header = worksheet.getRow(1)
  header.font = { bold: true, color: { argb: "FFFFFFFF" } }
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF166534" } }
  header.alignment = { vertical: "middle", wrapText: true }
  header.height = 24

  for (const row of params.rows) {
    const excelRow = worksheet.addRow(params.columns.map((column) => excelValue(row.getValue(column.id))))
    params.columns.forEach((column, index) => {
      const value = excelRow.getCell(index + 1).value
      if (column.hyperlink && typeof value === "string" && value) {
        excelRow.getCell(index + 1).value = { text: value, hyperlink: value }
        excelRow.getCell(index + 1).font = { color: { argb: "FF0563C1" }, underline: true }
      }
    })
  }

  worksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: params.columns.length },
  }

  const content = await workbook.xlsx.writeBuffer()
  saveAs(new Blob([content]), `${params.filename}.xlsx`)
}

/** Fecha legible para Excel (dd/mm/aaaa). Las fechas sin hora no se desplazan por zona horaria. */
export function excelDate(value?: string | null) {
  if (!value) return ""
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value
}
