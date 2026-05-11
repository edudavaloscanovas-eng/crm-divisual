import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PipelineClient } from '@/components/pipeline/pipeline-client'

export default async function PipelinePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: deals } = await supabase
    .from('deals')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return <PipelineClient userId={user.id} initialDeals={deals ?? []} />
}
