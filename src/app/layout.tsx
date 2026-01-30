import type { Metadata } from 'next'
import './globals.css'
import { Sidebar } from '@/shared/components/Sidebar'

export const metadata: Metadata = {
  title: 'PREVENT-AI Sentinel',
  description: 'Cybersecurity Management Platform',
}


import { AuthProvider } from '@/features/auth/components/AuthProvider'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-black text-slate-100">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}

