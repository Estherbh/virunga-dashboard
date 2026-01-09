'use client'

import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { PresentationProvider, PresentationControls } from '@/components/PresentationMode'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter'
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono'
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-[#050505] text-white`}>
        <PresentationProvider>
          {children}
          <PresentationControls />
        </PresentationProvider>
      </body>
    </html>
  )
}
