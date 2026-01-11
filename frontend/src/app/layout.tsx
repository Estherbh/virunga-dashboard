'use client'

import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import '@/../../public/assets/animations/virunga-animations.css'
import { PresentationProvider, PresentationControls } from '@/components/PresentationMode'
import { ToastProvider } from '@/components/Toast'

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
        <ToastProvider>
          <PresentationProvider>
            {children}
            <PresentationControls />
          </PresentationProvider>
        </ToastProvider>
      </body>
    </html>
  )
}
