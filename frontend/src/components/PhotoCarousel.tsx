'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Photo {
  src: string
  alt: string
  title: string
  description: string
}

interface PhotoCarouselProps {
  photos: Photo[]
  autoPlay?: boolean
  interval?: number
}

export default function PhotoCarousel({ photos, autoPlay = true, interval = 5000 }: PhotoCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (!autoPlay) return

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % photos.length)
    }, interval)

    return () => clearInterval(timer)
  }, [autoPlay, interval, photos.length])

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length)
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % photos.length)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  return (
    <div className="relative w-full max-w-5xl mx-auto">
      {/* Main Carousel */}
      <div className="relative overflow-hidden rounded-2xl aspect-[16/9] shadow-2xl">
        {/* Images */}
        <div
          className="flex transition-transform duration-700 ease-out h-full"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {photos.map((photo, index) => (
            <div key={index} className="min-w-full relative">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                className="object-cover"
                priority={index === 0}
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              {/* Text Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-8">
                <h3 className="text-white font-bold text-3xl mb-2">{photo.title}</h3>
                <p className="text-orange-200 text-lg">{photo.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Buttons */}
        <button
          onClick={goToPrevious}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-orange-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 group backdrop-blur-sm"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>

        <button
          onClick={goToNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-orange-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 group backdrop-blur-sm"
          aria-label="Next slide"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Dots Indicator */}
      <div className="flex justify-center gap-2 mt-6">
        {photos.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? 'w-8 bg-orange-500'
                : 'w-2 bg-zinc-600 hover:bg-zinc-500'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Thumbnail Navigation */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        {photos.map((photo, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`relative overflow-hidden rounded-lg aspect-[4/3] transition-all duration-300 ${
              index === currentIndex
                ? 'ring-4 ring-orange-500 scale-105'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              className="object-cover"
            />
            {index === currentIndex && (
              <div className="absolute inset-0 bg-orange-500/20" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
