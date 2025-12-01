import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { SiSmartthings } from 'react-icons/si'
import type { Box as BoxType } from '@/types/database'
import { BoxCard } from '@/components/box-card'
import { AddBoxDialog } from '@/components/add-box-dialog'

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
      <div className='mb-8 flex items-start justify-between'>
        <div>
          <h1 className='text-3xl font-bold mb-2'>Boxy</h1>
          <p className='text-muted-foreground'>
            Spravujte své IoT zařízení pro sběr zpětné vazby
          </p>
        </div>
        <AddBoxDialog />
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
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
          {boxesWithUsers.map((box) => (
            <BoxCard
              key={box.id}
              box={box}
              userEmail={box.user_email || user.email || undefined}
              userAvatar={
                box.user_avatar || user.user_metadata?.avatar_url || undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
