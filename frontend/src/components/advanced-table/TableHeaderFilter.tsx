'use client'

import React, { useState, useEffect } from 'react'
import { Column } from '@tanstack/react-table'
import { Filter, Calendar, Hash, Type, CheckSquare } from 'lucide-react'
import { FilterType } from '../../hooks/useTableFilters'

interface TableHeaderFilterProps {
  column: Column<any>
  type: FilterType
}

export default function TableHeaderFilter({ column, type }: TableHeaderFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [filterValue, setFilterValue] = useState('')
  const [operator, setOperator] = useState('contains')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [numberRange, setNumberRange] = useState({ min: '', max: '' })

  // Récupérer la valeur du filtre actuel
  const currentFilter = column.getFilterValue()
  const hasFilter = currentFilter !== undefined && currentFilter !== ''

  useEffect(() => {
    if (currentFilter) {
      if (type === 'date' && Array.isArray(currentFilter)) {
        setDateRange({ start: currentFilter[0] || '', end: currentFilter[1] || '' })
        setOperator('between')
      } else if (type === 'number' && Array.isArray(currentFilter)) {
        setNumberRange({ min: currentFilter[0] || '', max: currentFilter[1] || '' })
        setOperator('between')
      } else {
        setFilterValue(String(currentFilter))
      }
    }
  }, [currentFilter, type])

  const applyFilter = () => {
    let value: any = filterValue

    if (type === 'date') {
      if (operator === 'between' && dateRange.start && dateRange.end) {
        value = [dateRange.start, dateRange.end]
      } else if (filterValue) {
        value = filterValue
      }
    } else if (type === 'number') {
      if (operator === 'between' && numberRange.min && numberRange.max) {
        value = [Number(numberRange.min), Number(numberRange.max)]
      } else if (filterValue) {
        value = Number(filterValue)
      }
    } else if (type === 'boolean') {
      value = filterValue === 'true'
    }

    if (value !== '' && value !== null && value !== undefined) {
      column.setFilterValue({ value, operator, type })
    } else {
      column.setFilterValue(undefined)
    }

    setIsOpen(false)
  }

  const clearFilter = () => {
    column.setFilterValue(undefined)
    setFilterValue('')
    setDateRange({ start: '', end: '' })
    setNumberRange({ min: '', max: '' })
    setOperator('contains')
    setIsOpen(false)
  }

  const getFilterIcon = () => {
    switch (type) {
      case 'text': return <Type className="w-3 h-3" />
      case 'number': return <Hash className="w-3 h-3" />
      case 'date': return <Calendar className="w-3 h-3" />
      case 'boolean': return <CheckSquare className="w-3 h-3" />
      default: return <Filter className="w-3 h-3" />
    }
  }

  const renderFilterInput = () => {
    switch (type) {
      case 'text':
        return (
          <div className="space-y-2">
            <select
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
              className="w-full bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
            >
              <option value="contains">Contient</option>
              <option value="equals">Égal à</option>
              <option value="startsWith">Commence par</option>
              <option value="endsWith">Se termine par</option>
            </select>
            <input
              type="text"
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              placeholder="Valeur..."
              className="w-full bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
            />
          </div>
        )

      case 'number':
        return (
          <div className="space-y-2">
            <select
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
              className="w-full bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
            >
              <option value="equals">Égal à</option>
              <option value="greaterThan">Supérieur à</option>
              <option value="lessThan">Inférieur à</option>
              <option value="between">Entre</option>
            </select>
            {operator === 'between' ? (
              <div className="grid grid-cols-2 gap-1">
                <input
                  type="number"
                  placeholder="Min"
                  value={numberRange.min}
                  onChange={(e) => setNumberRange(prev => ({ ...prev, min: e.target.value }))}
                  className="bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={numberRange.max}
                  onChange={(e) => setNumberRange(prev => ({ ...prev, max: e.target.value }))}
                  className="bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
                />
              </div>
            ) : (
              <input
                type="number"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                placeholder="Valeur..."
                className="w-full bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
              />
            )}
          </div>
        )

      case 'date':
        return (
          <div className="space-y-2">
            <select
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
              className="w-full bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
            >
              <option value="equals">Égal à</option>
              <option value="greaterThan">Après</option>
              <option value="lessThan">Avant</option>
              <option value="between">Entre</option>
            </select>
            {operator === 'between' ? (
              <div className="grid grid-cols-2 gap-1">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  className="bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
                />
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  className="bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
                />
              </div>
            ) : (
              <input
                type="date"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                className="w-full bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
              />
            )}
          </div>
        )

      case 'boolean':
        return (
          <select
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            className="w-full bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
          >
            <option value="">Tous</option>
            <option value="true">Oui/Vrai</option>
            <option value="false">Non/Faux</option>
          </select>
        )

      default:
        return (
          <input
            type="text"
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            placeholder="Filtrer..."
            className="w-full bg-zinc-700 border border-zinc-600 text-white rounded px-2 py-1 text-sm"
          />
        )
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-1 rounded transition-colors ${
          hasFilter
            ? 'text-emerald-400 hover:bg-emerald-900/20'
            : 'text-zinc-400 hover:bg-zinc-700'
        }`}
        title="Filtrer cette colonne"
      >
        {getFilterIcon()}
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 z-50 mt-1 w-64 bg-zinc-800 border border-zinc-700 rounded-lg shadow-lg p-3">
          <div className="mb-3">
            <h4 className="text-sm font-medium text-white mb-2">Filtre</h4>
            {renderFilterInput()}
          </div>

          <div className="flex gap-2">
            <button
              onClick={applyFilter}
              className="flex-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-sm rounded transition-colors"
            >
              Appliquer
            </button>
            <button
              onClick={clearFilter}
              className="px-3 py-1 bg-zinc-600 hover:bg-zinc-500 text-white text-sm rounded transition-colors"
            >
              Effacer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}