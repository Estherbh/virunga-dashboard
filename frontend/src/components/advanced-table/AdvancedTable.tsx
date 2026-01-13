'use client'

import React, { useState, useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  PaginationState,
} from '@tanstack/react-table'
import { Search, Download, ChevronUp, ChevronDown, ChevronsUpDown, X } from 'lucide-react'
import { useTableFilters, FilterType } from '../../hooks/useTableFilters'
import { useTableExport, ExportFormat } from '../../hooks/useTableExport'
import { useTablePagination } from '../../hooks/useTablePagination'
import TableHeaderFilter from './TableHeaderFilter'
import TablePagination from './TablePagination'
import TableExport from './TableExport'

export interface TableColumn {
  id: string
  header: string
  type?: FilterType
  sortable?: boolean
  filterable?: boolean
  width?: number
  cell?: (value: any) => React.ReactNode
}

export interface AdvancedTableProps {
  data: any[]
  columns: TableColumn[]
  title?: string
  searchable?: boolean
  exportable?: boolean
  pagination?: boolean
  pageSize?: number
  pageSizeOptions?: number[]
  className?: string
}

export default function AdvancedTable({
  data,
  columns,
  title,
  searchable = true,
  exportable = true,
  pagination = true,
  pageSize = 10,
  pageSizeOptions = [5, 10, 25, 50, 100],
  className = ''
}: AdvancedTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [paginationState, setPaginationState] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  })

  // Hooks personnalisés
  const { exportData, isExporting } = useTableExport()

  // Transformer les colonnes pour TanStack Table
  const tableColumns = useMemo<ColumnDef<any>[]>(() =>
    columns.map(col => ({
      id: col.id,
      accessorKey: col.id,
      header: ({ column }) => (
        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <span className="font-medium text-white">{col.header}</span>
            {col.sortable !== false && (
              <button
                onClick={() => column.toggleSorting()}
                className="ml-2 p-1 hover:bg-zinc-700 rounded transition-colors"
              >
                {column.getIsSorted() === 'asc' ? (
                  <ChevronUp className="w-4 h-4" />
                ) : column.getIsSorted() === 'desc' ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronsUpDown className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
          {col.filterable !== false && (
            <TableHeaderFilter
              column={column}
              type={col.type || 'text'}
            />
          )}
        </div>
      ),
      cell: ({ getValue }) => {
        const value = getValue()
        if (col.cell) {
          return col.cell(value)
        }
        return <span>{String(value || '')}</span>
      },
      size: col.width || 150,
      enableSorting: col.sortable !== false,
      enableColumnFilter: col.filterable !== false,
    })),
    [columns]
  )

  // Configuration de la table
  const table = useReactTable({
    data,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPaginationState,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      pagination: paginationState,
    },
    enableMultiSort: true, // Tri multi-colonnes
  })

  // Gestion de l'export
  const handleExport = async (format: ExportFormat) => {
    try {
      await exportData(
        table.getFilteredRowModel().rows.map(row => row.original),
        columns,
        format,
        {
          filename: `${title || 'table'}-export-${new Date().toISOString().split('T')[0]}`,
          includeMetadata: true,
          filters: columnFilters,
          sortBy: sorting,
        }
      )
    } catch (error) {
      console.error('Erreur lors de l\'export:', error)
    }
  }

  return (
    <div className={`bg-surfaceHighlight/50 border border-border rounded-lg ${className}`}>
      {/* Header avec titre et contrôles */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          {title && (
            <h3 className="text-lg font-semibold text-white">{title}</h3>
          )}

          <div className="flex items-center gap-4 ml-auto">
            {/* Recherche globale */}
            {searchable && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={globalFilter}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 w-64"
                />
                {globalFilter && (
                  <button
                    onClick={() => setGlobalFilter('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* Export */}
            {exportable && (
              <TableExport
                onExport={handleExport}
                isExporting={isExporting}
                disabled={table.getFilteredRowModel().rows.length === 0}
              />
            )}
          </div>
        </div>

        {/* Informations sur les filtres actifs */}
        {(columnFilters.length > 0 || globalFilter) && (
          <div className="mt-3 flex items-center gap-2 text-sm text-zinc-400">
            <span>Filtres actifs:</span>
            {globalFilter && (
              <span className="px-2 py-1 bg-emerald-900/20 text-emerald-300 rounded">
                Recherche: "{globalFilter}"
              </span>
            )}
            {columnFilters.map((filter, index) => (
              <span key={index} className="px-2 py-1 bg-blue-900/20 text-blue-300 rounded">
                {columns.find(col => col.id === filter.id)?.header}: {String(filter.value)}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-zinc-800/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-zinc-400"
                >
                  Aucune donnée trouvée
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="hover:bg-surface/20 transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 text-sm text-zinc-300">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && (
        <TablePagination
          table={table}
          pageSizeOptions={pageSizeOptions}
        />
      )}
    </div>
  )
}