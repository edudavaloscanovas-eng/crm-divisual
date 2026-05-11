import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NewDealClient } from '@/components/deals/new-deal-client'

export default async function NewDealPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: contacts } = await supabase
    .from('contacts')
    .select('id, name, company')
    .eq('user_id', user.id)
    .order('name')

  return <NewDealClient userId={user.id} contacts={contacts ?? []} />
}
