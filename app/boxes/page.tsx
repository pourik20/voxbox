import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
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

interface BoxWithUser extends BoxType {
  user_email?: string
  user_avatar?: string
}

export default async function Boxes() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Fetch boxes with user information
  const { data: boxes, error } = await supabase
    .from('boxes')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching boxes:', error)
  }

  // Fetch user emails and avatars for boxes
  const boxesWithUsers: BoxWithUser[] = boxes
    ? await Promise.all(
        boxes.map(async (box) => {
          if (box.user_id) {
            const { data: userData } = await supabase.auth.admin.getUserById(
              box.user_id
            )
            return {
              ...box,
              user_email: userData?.user?.email,
              user_avatar: userData?.user?.user_metadata?.avatar_url,
            }
          }
          return box
        })
      )
    : []

  return (
    <div className='container mx-auto py-8 px-4'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold mb-2'>Boxy</h1>
        <p className='text-muted-foreground'>
          Spravujte své IoT zařízení pro sběr zpětné vazby
        </p>
      </div>

      {!boxes || boxes.length === 0 ? (
        <div className='text-center py-12'>
          <SiSmartthings className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
          <h3 className='text-lg font-semibold mb-2'>
            Zatím nemáte žádné boxy
          </h3>
          <p className='text-muted-foreground'>
            Začněte vytvořením nového zařízení pro sběr zpětné vazby
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl'>
          {boxesWithUsers.map((box) => (
            <Card
              key={box.id}
              className='hover:shadow-lg transition-shadow min-w-[380px] relative'
            >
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
                    <AvatarImage
                      src={box.user_avatar || user.user_metadata?.avatar_url}
                      alt={box.user_email || user.email || 'User'}
                    />
                    <AvatarFallback className='bg-primary/10 text-primary font-semibold'>
                      {(box.user_email || user.email)
                        ?.charAt(0)
                        .toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
