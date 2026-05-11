import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/sidebar'
import { Topbar } from '@/components/topbar'
import { Toast } from '@/components/ui/toast'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { count: contactCount }, { count: dealCount }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('contacts').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('deals').select('*', { count: 'exact', head: true }).eq('user_id', user.id).neq('stage', 'won'),
  ])

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: '100vh' }}>
      <Sidebar
        profile={profile}
        contactCount={contactCount ?? 0}
        activeDealCount={dealCount ?? 0}
      />
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Topbar profile={profile} />
        <main style={{ flex: 1 }}>
          {children}
        </main>
      </div>
      <Toast />
    </div>
  )
}
