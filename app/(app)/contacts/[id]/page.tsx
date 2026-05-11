import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ContactDetailClient } from '@/components/contacts/contact-detail-client'

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: contact }, { data: deals }, { data: activities }] = await Promise.all([
    supabase.from('contacts').select('*').eq('id', id).eq('user_id', user.id).single(),
    supabase.from('deals').select('*').eq('contact_id', id).eq('user_id', user.id),
    supabase.from('activities').select('*').eq('contact_id', id).eq('user_id', user.id).order('created_at', { ascending: false }),
  ])

  if (!contact) notFound()

  return (
    <ContactDetailClient
      userId={user.id}
      contact={contact}
      initialDeals={deals ?? []}
      initialActivities={activities ?? []}
    />
  )
}
