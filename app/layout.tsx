import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'CDE Fácil ERP',
  description: 'Sistema de Controle de Estoque',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning={true}>{children}</body>
    </html>
  )
}
