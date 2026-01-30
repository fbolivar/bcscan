import type { Metadata } from 'next'
import './globals.css'
import { Sidebar } from '@/shared/components/Sidebar'
import { AuthProvider } from '@/features/auth/components/AuthProvider'

export const metadata: Metadata = {
  title: 'PREVENT-AI Sentinel',
  description: 'Cybersecurity Management Platform',
}


export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&family=JetBrains+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-black text-slate-100 font-sans">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}

