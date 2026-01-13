'use client'

import { useState, useMemo } from 'react'

export type FilterType = 'text' | 'number' | 'date' | 'select' | 'boolean'

export interface ColumnFilter {
  id: string
  type: FilterType
  value: any
  operator?: 'contains' | 'equals' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan' | 'between' | 'in'
}

export interface TableFiltersState {
  globalFilter: string
  columnFilters: ColumnFilter[]
}

export function useTableFilters(initialFilters: TableFiltersState = { globalFilter: '', columnFilters: [] }) {
  const [filters, setFilters] = useState<TableFiltersState>(initialFilters)

  const updateGlobalFilter = (value: string) => {
    setFilters(prev => ({ ...prev, globalFilter: value }))
  }

  const updateColumnFilter = (columnId: string, filter: Partial<ColumnFilter>) => {
    setFilters(prev => ({
      ...prev,
      columnFilters: prev.columnFilters.map(f =>
        f.id === columnId ? { ...f, ...filter } : f
      ).filter(f => f.value !== '' && f.value !== null && f.value !== undefined)
    }))
  }

  const addColumnFilter = (filter: ColumnFilter) => {
    setFilters(prev => ({
      ...prev,
      columnFilters: [...prev.columnFilters.filter(f => f.id !== filter.id), filter]
    }))
  }

  const removeColumnFilter = (columnId: string) => {
    setFilters(prev => ({
      ...prev,
      columnFilters: prev.columnFilters.filter(f => f.id !== columnId)
    }))
  }

  const clearAllFilters = () => {
    setFilters({ globalFilter: '', columnFilters: [] })
  }

  // Appliquer les filtres aux données
  const applyFilters = <T extends Record<string, any>>(data: T[]): T[] => {
    return useMemo(() => {
      let filteredData = [...data]

      // Filtre global (recherche dans toutes les colonnes)
      if (filters.globalFilter) {
        const searchTerm = filters.globalFilter.toLowerCase()
        filteredData = filteredData.filter(row =>
          Object.values(row).some(value =>
            String(value).toLowerCase().includes(searchTerm)
          )
        )
      }

      // Filtres par colonne
      filters.columnFilters.forEach(filter => {
        filteredData = filteredData.filter(row => {
          const cellValue = row[filter.id]
          if (cellValue === null || cellValue === undefined) return false

          switch (filter.type) {
            case 'text':
              return applyTextFilter(String(cellValue), filter)
            case 'number':
              return applyNumberFilter(Number(cellValue), filter)
            case 'date':
              return applyDateFilter(cellValue, filter)
            case 'boolean':
              return applyBooleanFilter(Boolean(cellValue), filter)
            case 'select':
              return applySelectFilter(cellValue, filter)
            default:
              return true
          }
        })
      })

      return filteredData
    }, [data, filters])
  }

  return {
    filters,
    updateGlobalFilter,
    updateColumnFilter,
    addColumnFilter,
    removeColumnFilter,
    clearAllFilters,
    applyFilters
  }
}

// Fonctions de filtrage par type
function applyTextFilter(value: string, filter: ColumnFilter): boolean {
  const filterValue = String(filter.value).toLowerCase()
  const cellValue = value.toLowerCase()

  switch (filter.operator || 'contains') {
    case 'contains':
      return cellValue.includes(filterValue)
    case 'equals':
      return cellValue === filterValue
    case 'startsWith':
      return cellValue.startsWith(filterValue)
    case 'endsWith':
      return cellValue.endsWith(filterValue)
    default:
      return true
  }
}

function applyNumberFilter(value: number, filter: ColumnFilter): boolean {
  const filterValue = Number(filter.value)

  switch (filter.operator || 'equals') {
    case 'equals':
      return value === filterValue
    case 'greaterThan':
      return value > filterValue
    case 'lessThan':
      return value < filterValue
    case 'between':
      const [min, max] = Array.isArray(filter.value) ? filter.value : [filterValue, filterValue]
      return value >= min && value <= max
    default:
      return true
  }
}

function applyDateFilter(value: any, filter: ColumnFilter): boolean {
  const cellDate = new Date(value)
  const filterValue = filter.value

  if (filter.operator === 'between' && Array.isArray(filterValue)) {
    const [start, end] = filterValue.map(d => new Date(d))
    return cellDate >= start && cellDate <= end
  }

  const filterDate = new Date(filterValue)
  switch (filter.operator || 'equals') {
    case 'equals':
      return cellDate.toDateString() === filterDate.toDateString()
    case 'greaterThan':
      return cellDate > filterDate
    case 'lessThan':
      return cellDate < filterDate
    default:
      return true
  }
}

function applyBooleanFilter(value: boolean, filter: ColumnFilter): boolean {
  return value === Boolean(filter.value)
}

function applySelectFilter(value: any, filter: ColumnFilter): boolean {
  if (Array.isArray(filter.value)) {
    return filter.value.includes(value)
  }
  return value === filter.value
}