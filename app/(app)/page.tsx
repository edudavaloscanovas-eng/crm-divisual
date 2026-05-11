import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardClient } from '@/components/dashboard/dashboard-client'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: deals },
    { data: contacts },
    { data: activities },
    { data: profile },
  ] = await Promise.all([
    supabase.from('deals').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('contacts').select('*').eq('user_id', user.id),
    supabase.from('activities').select('*').eq('user_id', user.id)
      .gte('scheduled_at', new Date().toISOString().slice(0, 10))
      .order('scheduled_at', { ascending: true })
      .limit(10),
    supabase.from('profiles').select('*').eq('id', user.id).single(),
  ])

  return (
    <DashboardClient
      userId={user.id}
      initialDeals={deals ?? []}
      initialContacts={contacts ?? []}
      initialActivities={activities ?? []}
      profile={profile}
    />
  )
}
