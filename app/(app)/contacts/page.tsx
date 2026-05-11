import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ContactsClient } from '@/components/contacts/contacts-client'

export default async function ContactsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: contacts } = await supabase
    .from('contacts')
    .select('*')
    .eq('user_id', user.id)
    .order('value', { ascending: false })

  return <ContactsClient userId={user.id} initialContacts={contacts ?? []} />
}
