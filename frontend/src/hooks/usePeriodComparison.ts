'use client'

import { useState, useMemo } from 'react'

export type ComparisonPeriod = '2024' | '2025' | 'comparison'

export interface PeriodData {
  year: string
  month: string
  value: number
  label: string
}

export interface ComparisonResult {
  current: number
  previous: number
  difference: number
  percentageChange: number
  trend: 'up' | 'down' | 'stable'
}

export function usePeriodComparison() {
  const [selectedPeriod, setSelectedPeriod] = useState<ComparisonPeriod>('2024')

  // Données simulées pour 2024 et 2025
  const mockData2024 = useMemo(() => [
    { year: '2024', month: '01', value: 45, label: 'Janvier 2024' },
    { year: '2024', month: '02', value: 52, label: 'Février 2024' },
    { year: '2024', month: '03', value: 48, label: 'Mars 2024' },
    { year: '2024', month: '04', value: 58, label: 'Avril 2024' },
    { year: '2024', month: '05', value: 65, label: 'Mai 2024' },
    { year: '2024', month: '06', value: 72, label: 'Juin 2024' },
    { year: '2024', month: '07', value: 68, label: 'Juillet 2024' },
    { year: '2024', month: '08', value: 75, label: 'Août 2024' },
    { year: '2024', month: '09', value: 78, label: 'Septembre 2024' },
    { year: '2024', month: '10', value: 82, label: 'Octobre 2024' },
    { year: '2024', month: '11', value: 85, label: 'Novembre 2024' },
    { year: '2024', month: '12', value: 88, label: 'Décembre 2024' },
  ], [])

  const mockData2025 = useMemo(() => [
    { year: '2025', month: '01', value: 52, label: 'Janvier 2025' },
    { year: '2025', month: '02', value: 58, label: 'Février 2025' },
    { year: '2025', month: '03', value: 55, label: 'Mars 2025' },
    { year: '2025', month: '04', value: 65, label: 'Avril 2025' },
    { year: '2025', month: '05', value: 72, label: 'Mai 2025' },
    { year: '2025', month: '06', value: 78, label: 'Juin 2025' },
    { year: '2025', month: '07', value: 82, label: 'Juillet 2025' },
    { year: '2025', month: '08', value: 85, label: 'Août 2025' },
    { year: '2025', month: '09', value: 88, label: 'Septembre 2025' },
    { year: '2025', month: '10', value: 92, label: 'Octobre 2025' },
    { year: '2025', month: '11', value: 95, label: 'Novembre 2025' },
    { year: '2025', month: '12', value: 98, label: 'Décembre 2025' },
  ], [])

  // Calculer les comparaisons mensuelles
  const monthlyComparisons = useMemo(() => {
    const comparisons: Record<string, ComparisonResult> = {}

    mockData2025.forEach(item2025 => {
      const item2024 = mockData2024.find(item => item.month === item2025.month)
      if (item2024) {
        const current = item2025.value
        const previous = item2024.value
        const difference = current - previous
        const percentageChange = previous !== 0 ? ((difference / previous) * 100) : 0

        comparisons[item2025.month] = {
          current,
          previous,
          difference,
          percentageChange,
          trend: difference > 0 ? 'up' : difference < 0 ? 'down' : 'stable'
        }
      }
    })

    return comparisons
  }, [mockData2024, mockData2025])

  // Données pour les graphiques selon la période sélectionnée
  const chartData = useMemo(() => {
    switch (selectedPeriod) {
      case '2024':
        return mockData2024
      case '2025':
        return mockData2025
      case 'comparison':
        // Pour la comparaison, on combine les deux périodes
        return [
          ...mockData2024.map(item => ({ ...item, period: '2024' })),
          ...mockData2025.map(item => ({ ...item, period: '2025' }))
        ]
      default:
        return mockData2024
    }
  }, [selectedPeriod, mockData2024, mockData2025])

  // Statistiques générales de comparaison
  const overallComparison = useMemo(() => {
    const total2024 = mockData2024.reduce((sum, item) => sum + item.value, 0)
    const total2025 = mockData2025.reduce((sum, item) => sum + item.value, 0)
    const difference = total2025 - total2024
    const percentageChange = total2024 !== 0 ? ((difference / total2024) * 100) : 0

    return {
      total2024,
      total2025,
      difference,
      percentageChange,
      trend: difference > 0 ? 'up' : difference < 0 ? 'down' : 'stable' as 'up' | 'down' | 'stable'
    }
  }, [mockData2024, mockData2025])

  // Fonction pour obtenir les données formatées pour Chart.js
  const getChartData = (type: 'line' | 'bar' = 'line') => {
    if (selectedPeriod === 'comparison') {
      return {
        labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
        datasets: [
          {
            label: '2024',
            data: mockData2024.map(item => item.value),
            borderColor: 'rgb(156, 163, 175)',
            backgroundColor: 'rgba(156, 163, 175, 0.1)',
            fill: type === 'line',
          },
          {
            label: '2025',
            data: mockData2025.map(item => item.value),
            borderColor: 'rgb(34, 197, 94)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            fill: type === 'line',
          }
        ]
      }
    }

    const data = selectedPeriod === '2024' ? mockData2024 : mockData2025
    return {
      labels: data.map(item => item.month),
      datasets: [{
        label: selectedPeriod,
        data: data.map(item => item.value),
        borderColor: selectedPeriod === '2024' ? 'rgb(156, 163, 175)' : 'rgb(34, 197, 94)',
        backgroundColor: selectedPeriod === '2024' ? 'rgba(156, 163, 175, 0.1)' : 'rgba(34, 197, 94, 0.1)',
        fill: type === 'line',
      }]
    }
  }

  return {
    selectedPeriod,
    setSelectedPeriod,
    chartData,
    monthlyComparisons,
    overallComparison,
    getChartData,
    data2024: mockData2024,
    data2025: mockData2025
  }
}