import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { CalendarDays, Users, Box } from 'lucide-react'
import type { Event as EventType } from '@/types/database'

interface EventCardProps {
  event: EventType & {
    box_name?: string
    response_count?: number
    is_active?: boolean
  }
  userEmail?: string
  userAvatar?: string
  userName?: string
}

export function EventCard({
  event,
  userEmail,
  userAvatar,
  userName,
}: EventCardProps) {
  return (
    <Card className='hover:shadow-lg transition-all hover:scale-[1.02] duration-200'>
      <CardHeader className='pb-3'>
        <div className='flex items-start justify-between gap-4'>
          <div className='flex-1 min-w-0'>
            <CardTitle className='text-xl mb-2'>
              {event.title || 'Nepojmenovaný event'}
            </CardTitle>
            <CardDescription className='space-y-1.5'>
              <div className='flex items-center gap-2'>
                <Box className='h-4 w-4' />
                {event.box_name}
              </div>
              <div className='flex items-center gap-2'>
                <Avatar className='h-5 w-5 border'>
                  <AvatarImage src={userAvatar} alt={userEmail || 'User'} />
                  <AvatarFallback className='text-[8px]'>
                    {userEmail?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className='text-xs'>{userName || userEmail}</span>
              </div>
            </CardDescription>
          </div>
          <Badge
            variant={event.is_active ? 'default' : 'secondary'}
            className={
              event.is_active
                ? 'shrink-0 bg-green-600 hover:bg-green-700'
                : 'shrink-0'
            }
          >
            {event.is_active ? 'Aktivní' : 'Neaktivní'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-2 gap-4'>
          {/* Response count */}
          <div className='flex flex-col items-center p-4 rounded-lg border h-[140px]'>
            <div className='p-2 bg-muted rounded-full mb-3'>
              <Users className='h-5 w-5 text-primary' />
            </div>
            <div className='text-sm font-medium mb-2'>Celkem odpovědí</div>
            <div className='text-3xl font-bold text-primary mt-auto'>
              {event.response_count || 0}
            </div>
          </div>

          {/* Date range display */}
          <div className='flex flex-col items-center p-4 bg-background rounded-lg border h-[140px]'>
            <div className='p-2 bg-muted rounded-full mb-3'>
              <CalendarDays className='h-5 w-5 text-muted-foreground' />
            </div>
            <div className='text-sm font-medium mb-2'>
              {event.date_start && event.date_end
                ? 'Období eventu'
                : event.date_start
                ? 'Datum začátku'
                : 'Datum eventu'}
            </div>
            <div className='mt-auto'>
              {event.date_start && event.date_end ? (
                <div className='text-sm font-semibold text-center'>
                  {new Date(event.date_start).toLocaleDateString('cs-CZ', {
                    day: 'numeric',
                    month: 'short',
                  })}{' '}
                  →{' '}
                  {new Date(event.date_end).toLocaleDateString('cs-CZ', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </div>
              ) : event.date_start ? (
                <div className='text-sm font-semibold'>
                  {new Date(event.date_start).toLocaleDateString('cs-CZ', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </div>
              ) : (
                <div className='text-sm font-semibold text-muted-foreground'>
                  —
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
