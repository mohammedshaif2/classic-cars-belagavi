import './globals.css'
import type { Viewport } from 'next'
import Sidebar from '@/components/Sidebar'
import { AuthProvider } from '@/components/AuthProvider'

export const metadata = {
  title: 'Classic cars Belagavi',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-[100dvh] antialiased overflow-x-hidden">
        <AuthProvider>
          <div className="flex min-h-[100dvh] w-full">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0 page-enter">
              {children}
            </div>
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}