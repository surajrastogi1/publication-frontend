import type { ReactNode } from "react"
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable"
import { TableCell, TableRow } from "@/components/table"

interface ReportDataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowId: (row: T) => string
  emptyMessage: string
  footerCells?: ReactNode[]
  isLoading?: boolean
  emptyState?: ReactNode
}

export function ReportDataTable<T>({
  columns,
  rows,
  rowId,
  emptyMessage,
  footerCells,
  isLoading = false,
  emptyState,
}: ReportDataTableProps<T>) {
  return (
    <DataTable
      columns={columns}
      data={rows}
      emptyMessage={emptyMessage}
      emptyState={emptyState}
      footer={footerCells?.length === columns.length ? (
        <TableRow>
          {footerCells.map((cell, index) => (
            <TableCell className={columns[index].className} key={index}>{cell}</TableCell>
          ))}
        </TableRow>
      ) : undefined}
      getRowId={rowId}
      isLoading={isLoading}
    />
  )
}
