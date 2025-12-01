import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { SiSmartthings } from 'react-icons/si'
import type { Box as BoxType } from '@/types/database'
import Link from 'next/link'

interface BoxCardProps {
  box: BoxType
  userEmail?: string
  userAvatar?: string
}

export function BoxCard({ box, userEmail, userAvatar }: BoxCardProps) {
  return (
    <Link href={`/boxes/${box.id}`}>
      <Card className='hover:shadow-lg transition-shadow min-w-[380px] relative cursor-pointer'>
        <CardHeader>
          <div className='flex items-start gap-4'>
            <div className='py-2'>
              <SiSmartthings className='h-8 w-8 text-primary' />
            </div>
            <div className='flex-1 min-w-0'>
              <CardTitle className='text-lg mb-1'>Box</CardTitle>
              <CardDescription className='font-mono text-[10px] leading-tight'>
                {box.id}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='space-y-3 text-sm pb-10'>
            <div>
              <div className='text-muted-foreground text-xs'>
                Datum vytvoření
              </div>
              <div className='font-medium'>
                {new Date(box.created_at).toLocaleDateString('cs-CZ', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </div>
            </div>
          </div>
          <div className='absolute bottom-6 right-6'>
            <Avatar className='h-10 w-10 border-2 border-background shadow-md'>
              <AvatarImage src={userAvatar} alt={userEmail || 'User'} />
              <AvatarFallback className='bg-primary/10 text-primary font-semibold'>
                {userEmail?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
