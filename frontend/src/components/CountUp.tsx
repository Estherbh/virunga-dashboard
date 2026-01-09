'use client'

import { useEffect, useRef } from 'react'
import { animate } from 'framer-motion'

interface CountUpProps {
  end: number
  duration?: number
  decimals?: number
  onComplete?: () => void
}

export default function CountUp({ end, duration = 1.5, decimals = 0, onComplete }: CountUpProps) {
  const nodeRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const node = nodeRef.current
    if (!node) return

    const controls = animate(0, end, {
      duration,
      onUpdate(value) {
        node.textContent = value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      },
      onComplete,
    })

    return () => controls.stop()
  }, [end, duration, decimals, onComplete])

  return <span ref={nodeRef} />
}
