import { redirect } from 'next/navigation'
import { requireSessionWithMerchant } from '@/lib/session'
import { MerchantProvider } from '@/lib/merchant-context'
import { AppLangProvider } from '@/lib/i18n/app-lang-context'
import { DashboardShell } from './dashboard-shell'
import { getApiToken, getCurrentMerchant } from '@/lib/current-merchant'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { session, merchantId, isAdmin } = await requireSessionWithMerchant()

  // Users who signed up via Google land here without a merchant record.
  // Route them through /onboarding to collect business name + category.
  // Admins are exempt — they don't own a merchant of their own.
  if (!merchantId && !isAdmin) {
    redirect('/onboarding')
  }

  // Null when the API is offline: the shell then renders without its details
  const merchant = merchantId ? await getCurrentMerchant(session.user.id, merchantId) : null
  const apiToken = merchantId ? await getApiToken(session.user.id, merchantId) : undefined

  return (
    <AppLangProvider>
      <MerchantProvider
        merchantId={merchantId ?? ''}
        merchantTier={merchant?.subscriptionTier}
        merchantSlug={merchant?.slug}
        apiToken={apiToken}
      >
        <DashboardShell
          user={session.user}
          merchantName={merchant?.name}
          merchantSlug={merchant?.slug}
          merchantTier={merchant?.subscriptionTier}
          isAdmin={isAdmin}
        >
          {children}
        </DashboardShell>
      </MerchantProvider>
    </AppLangProvider>
  )
}
