import type { ReactNode } from 'react'
import { AppLangProvider } from '@/lib/i18n/app-lang-context'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AppLangProvider>{children}</AppLangProvider>
}
