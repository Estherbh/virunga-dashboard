'use client'

import { useEffect, useRef, useState, ReactNode } from 'react'

interface AnimatedChartProps {
  children: ReactNode
  delay?: number
}

export default function AnimatedChart({ children, delay = 0 }: AnimatedChartProps) {
  const [isVisible, setIsVisible] = useState(false)
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, delay)

    return () => clearTimeout(timer)
  }, [delay])

  return (
    <div
      ref={chartRef}
      className={`transition-all duration-300 ease-out ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-4 scale-95'
      }`}
      style={{
        transitionDelay: `${delay}ms`
      }}
    >
      {children}
    </div>
  )
}
