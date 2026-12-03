import { redirect } from 'next/navigation'
import BibleNotesWorkspace from '@/components/biblia/BibleNotesWorkspace'
import OfflineNotesOwnerMarker from '@/components/biblia/OfflineNotesOwnerMarker'
import { createClient } from '@/lib/supabase/server'

export default async function NotasBibliaPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const { returnTo } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <>
      <OfflineNotesOwnerMarker userId={user.id} />
      <BibleNotesWorkspace userId={user.id} modo="claro" returnTo={returnTo} />
    </>
  )
}
