'use client'

import React from 'react'
import { Table } from '@tanstack/react-table'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Info } from 'lucide-react'

interface TablePaginationProps {
  table: Table<any>
  pageSizeOptions?: number[]
  showInfo?: boolean
  showPerformance?: boolean
}

export default function TablePagination({
  table,
  pageSizeOptions = [5, 10, 25, 50, 100],
  showInfo = true,
  showPerformance = false
}: TablePaginationProps) {
  const pagination = table.getState().pagination
  const totalRows = table.getFilteredRowModel().rows.length
  const totalPages = table.getPageCount()
  const currentPage = pagination.pageIndex + 1

  // Calculer les numéros de page visibles (pagination intelligente)
  const getVisiblePages = () => {
    const maxVisible = 7
    const pages: (number | string)[] = []

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      const halfVisible = Math.floor(maxVisible / 2)
      let start = Math.max(1, currentPage - halfVisible)
      let end = Math.min(totalPages, start + maxVisible - 1)

      // Ajuster si on est proche du début ou de la fin
      if (end - start + 1 < maxVisible) {
        if (start === 1) {
          end = Math.min(totalPages, start + maxVisible - 1)
        } else if (end === totalPages) {
          start = Math.max(1, end - maxVisible + 1)
        }
      }

      // Ajouter les points de suspension si nécessaire
      if (start > 1) {
        pages.push(1)
        if (start > 2) pages.push('...')
      }

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (end < totalPages) {
        if (end < totalPages - 1) pages.push('...')
        pages.push(totalPages)
      }
    }

    return pages
  }

  const visiblePages = getVisiblePages()

  const goToPage = (page: number) => {
    table.setPageIndex(page - 1) // 0-indexed
  }

  const startRow = pagination.pageIndex * pagination.pageSize + 1
  const endRow = Math.min(startRow + pagination.pageSize - 1, totalRows)

  return (
    <div className="px-4 py-3 border-t border-border bg-zinc-900/20">
      <div className="flex items-center justify-between">
        {/* Informations */}
        {showInfo && (
          <div className="flex items-center gap-4 text-sm text-zinc-400">
            <span>
              {totalRows === 0
                ? 'Aucune donnée'
                : `${startRow}-${endRow} sur ${totalRows} éléments`
              }
            </span>

            {showPerformance && (
              <div className="flex items-center gap-1">
                <Info className="w-3 h-3" />
                <span>Page {currentPage}/{totalPages}</span>
              </div>
            )}
          </div>
        )}

        {/* Contrôles de pagination */}
        <div className="flex items-center gap-2">
          {/* Sélecteur de taille de page */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-zinc-400">Lignes:</span>
            <select
              value={pagination.pageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
              className="bg-zinc-800 border border-zinc-700 text-white rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {pageSizeOptions.map(size => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          {/* Boutons de navigation */}
          <div className="flex items-center gap-1">
            {/* Première page */}
            <button
              onClick={() => goToPage(1)}
              disabled={!table.getCanPreviousPage()}
              className="p-1 rounded hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-400 hover:text-white transition-colors"
              title="Première page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>

            {/* Page précédente */}
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="p-1 rounded hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-400 hover:text-white transition-colors"
              title="Page précédente"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Numéros de page */}
            <div className="flex items-center gap-1">
              {visiblePages.map((page, index) => (
                <React.Fragment key={index}>
                  {page === '...' ? (
                    <span className="px-2 py-1 text-zinc-500">...</span>
                  ) : (
                    <button
                      onClick={() => goToPage(page as number)}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        currentPage === page
                          ? 'bg-emerald-600 text-white'
                          : 'text-zinc-400 hover:bg-zinc-700 hover:text-white'
                      }`}
                    >
                      {page}
                    </button>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Page suivante */}
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="p-1 rounded hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-400 hover:text-white transition-colors"
              title="Page suivante"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Dernière page */}
            <button
              onClick={() => goToPage(totalPages)}
              disabled={!table.getCanNextPage()}
              className="p-1 rounded hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-400 hover:text-white transition-colors"
              title="Dernière page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}