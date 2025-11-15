import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { CalendarDays } from 'lucide-react'
import type { Event as EventType } from '@/types/database'
import { EventCard } from '@/components/event-card'

interface EventWithDetails extends EventType {
  box_name?: string
  response_count?: number
  is_active?: boolean
}

export default async function Events() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Fetch events with box information
  const { data: events, error } = await supabase
    .from('events')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching events:', error)
  }

  // Fetch additional details for events
  const eventsWithDetails: EventWithDetails[] = events
    ? await Promise.all(
        events.map(async (event) => {
          // Placeholder for box name and response count
          // Will be replaced with actual data once database schema is finalized
          const isActive =
            event.date_start && event.date_end
              ? new Date() >= new Date(event.date_start) &&
                new Date() <= new Date(event.date_end)
              : false

          return {
            ...event,
            box_name: event.box_id
              ? 'Box #' + event.box_id.slice(0, 8)
              : 'Žádný box',
            response_count: Math.floor(Math.random() * 100), // Temporary placeholder
            is_active: isActive,
          }
        })
      )
    : []

  return (
    <div className='container mx-auto py-8 px-4'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold mb-2'>Eventy</h1>
        <p className='text-muted-foreground'>
          Přehled vašich eventů a kampaní pro sběr zpětné vazby
        </p>
      </div>

      {!events || events.length === 0 ? (
        <div className='text-center py-12'>
          <CalendarDays className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
          <h3 className='text-lg font-semibold mb-2'>
            Zatím nemáte žádné eventy
          </h3>
          <p className='text-muted-foreground'>
            Vytvořte nový event pro sběr zpětné vazby od účastníků
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl'>
          {eventsWithDetails.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              userEmail={user.email || undefined}
              userAvatar={user.user_metadata?.avatar_url || undefined}
              userName={user.user_metadata?.user_name || undefined}
            />
          ))}
        </div>
      )}
    </div>
  )
}
