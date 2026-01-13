'use client'

import { useState, useMemo, useCallback } from 'react'

export interface PaginationState {
  pageIndex: number
  pageSize: number
}

export interface PaginationOptions {
  defaultPageSize?: number
  pageSizeOptions?: number[]
  showPageSizeSelector?: boolean
  showPageInfo?: boolean
  showNavigation?: boolean
}

export interface PaginationResult {
  pageIndex: number
  pageSize: number
  totalPages: number
  totalItems: number
  startIndex: number
  endIndex: number
  hasNextPage: boolean
  hasPreviousPage: boolean
  pageItems: any[]
  goToPage: (page: number) => void
  nextPage: () => void
  previousPage: () => void
  setPageSize: (size: number) => void
  canGoToPage: (page: number) => boolean
}

export function useTablePagination(
  data: any[],
  initialState: PaginationState = { pageIndex: 0, pageSize: 10 },
  options: PaginationOptions = {}
) {
  const {
    defaultPageSize = 10,
    pageSizeOptions = [5, 10, 25, 50, 100],
    showPageSizeSelector = true,
    showPageInfo = true,
    showNavigation = true
  } = options

  const [pagination, setPagination] = useState<PaginationState>({
    ...initialState,
    pageSize: initialState.pageSize || defaultPageSize
  })

  // Calculer les informations de pagination
  const paginationInfo = useMemo(() => {
    const totalItems = data.length
    const totalPages = Math.ceil(totalItems / pagination.pageSize)
    const startIndex = pagination.pageIndex * pagination.pageSize
    const endIndex = Math.min(startIndex + pagination.pageSize, totalItems)
    const pageItems = data.slice(startIndex, endIndex)

    return {
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize,
      totalPages,
      totalItems,
      startIndex: startIndex + 1, // 1-indexed
      endIndex,
      hasNextPage: pagination.pageIndex < totalPages - 1,
      hasPreviousPage: pagination.pageIndex > 0,
      pageItems
    }
  }, [data, pagination])

  // Fonctions de navigation
  const goToPage = useCallback((page: number) => {
    const clampedPage = Math.max(0, Math.min(page, paginationInfo.totalPages - 1))
    setPagination(prev => ({ ...prev, pageIndex: clampedPage }))
  }, [paginationInfo.totalPages])

  const nextPage = useCallback(() => {
    if (paginationInfo.hasNextPage) {
      setPagination(prev => ({ ...prev, pageIndex: prev.pageIndex + 1 }))
    }
  }, [paginationInfo.hasNextPage])

  const previousPage = useCallback(() => {
    if (paginationInfo.hasPreviousPage) {
      setPagination(prev => ({ ...prev, pageIndex: prev.pageIndex - 1 }))
    }
  }, [paginationInfo.hasPreviousPage])

  const setPageSize = useCallback((size: number) => {
    setPagination(prev => ({
      pageSize: size,
      pageIndex: 0 // Reset to first page when changing page size
    }))
  }, [])

  const canGoToPage = useCallback((page: number) => {
    return page >= 0 && page < paginationInfo.totalPages
  }, [paginationInfo.totalPages])

  // Pagination intelligente : calculer les numéros de page à afficher
  const visiblePageNumbers = useMemo(() => {
    const { pageIndex, totalPages } = paginationInfo
    const maxVisible = 7 // Nombre maximum de numéros de page visibles

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i)
    }

    const halfVisible = Math.floor(maxVisible / 2)
    let start = Math.max(0, pageIndex - halfVisible)
    let end = Math.min(totalPages - 1, start + maxVisible - 1)

    // Ajuster si on est proche du début ou de la fin
    if (end - start + 1 < maxVisible) {
      if (start === 0) {
        end = Math.min(totalPages - 1, start + maxVisible - 1)
      } else if (end === totalPages - 1) {
        start = Math.max(0, end - maxVisible + 1)
      }
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  }, [paginationInfo])

  // Statistiques de performance
  const performanceStats = useMemo(() => {
    const startTime = performance.now()
    // Simuler un petit calcul
    const endTime = performance.now()

    return {
      renderTime: (endTime - startTime).toFixed(2) + 'ms',
      memoryUsage: (paginationInfo.pageItems.length * 0.1).toFixed(1) + ' KB', // Estimation
      totalItems: paginationInfo.totalItems,
      filteredItems: data.length
    }
  }, [paginationInfo, data.length])

  const result: PaginationResult & {
    visiblePageNumbers: number[]
    performanceStats: typeof performanceStats
    options: PaginationOptions
  } = {
    ...paginationInfo,
    goToPage,
    nextPage,
    previousPage,
    setPageSize,
    canGoToPage,
    visiblePageNumbers,
    performanceStats,
    options: {
      defaultPageSize,
      pageSizeOptions,
      showPageSizeSelector,
      showPageInfo,
      showNavigation
    }
  }

  return result
}