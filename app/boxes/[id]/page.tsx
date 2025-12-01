import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { notFound } from 'next/navigation'
import type { Report } from '@/types/database'
import { SiSmartthings } from 'react-icons/si'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface BoxPageProps {
  params: Promise<{ id: string }>
}

export default async function BoxPage({ params }: BoxPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Fetch box
  const { data: box, error: boxError } = await supabase
    .from('boxes')
    .select('*')
    .eq('id', id)
    .single()

  if (boxError || !box) {
    notFound()
  }

  // Check if user owns this box
  if (box.user_id !== user.id) {
    redirect('/boxes')
  }

  // Fetch reports for this box
  const { data: reports, error: reportsError } = await supabase
    .from('reports')
    .select('*')
    .eq('box_id', id)
    .order('timestamp', { ascending: false })

  if (reportsError) {
    console.error('Error fetching reports:', reportsError)
  }

  const totalReports = reports?.length || 0
  const totalClicks =
    reports?.reduce(
      (sum, r) =>
        sum +
        (r.button1 || 0) +
        (r.button2 || 0) +
        (r.button3 || 0) +
        (r.button4 || 0),
      0
    ) || 0

  return (
    <div className='container mx-auto py-8 px-4'>
      <div className='mb-6'>
        <Link href='/boxes'>
          <Button variant='ghost' size='sm'>
            <ArrowLeft className='mr-2 h-4 w-4' />
            Zpět na boxy
          </Button>
        </Link>
      </div>

      <div className='mb-8'>
        <div className='flex items-center gap-4 mb-4'>
          <SiSmartthings className='h-10 w-10 text-primary' />
          <div>
            <h1 className='text-3xl font-bold'>Box Detail</h1>
            <p className='text-muted-foreground font-mono text-sm'>{id}</p>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mt-6'>
          <Card>
            <CardHeader className='pb-3'>
              <CardDescription>Celkem reportů</CardDescription>
              <CardTitle className='text-3xl'>{totalReports}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className='pb-3'>
              <CardDescription>Celkem kliknutí</CardDescription>
              <CardTitle className='text-3xl'>{totalClicks}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className='pb-3'>
              <CardDescription>Datum vytvoření</CardDescription>
              <CardTitle className='text-lg'>
                {new Date(box.created_at).toLocaleDateString('cs-CZ', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>

      <div>
        <h2 className='text-2xl font-bold mb-4'>Reporty</h2>
        {!reports || reports.length === 0 ? (
          <Card>
            <CardContent className='py-12 text-center'>
              <p className='text-muted-foreground'>Zatím žádné reporty</p>
            </CardContent>
          </Card>
        ) : (
          <div className='space-y-4'>
            {reports.map((report) => (
              <Card key={report.id}>
                <CardHeader>
                  <div className='flex items-start justify-between'>
                    <div>
                      <CardTitle className='text-base font-mono'>
                        {report.id}
                      </CardTitle>
                      <CardDescription>
                        {report.timestamp
                          ? new Date(report.timestamp).toLocaleString('cs-CZ')
                          : 'Bez časového razítka'}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className='grid grid-cols-4 gap-4'>
                    <div className='text-center'>
                      <div className='text-sm text-muted-foreground mb-1'>
                        Tlačítko 1
                      </div>
                      <div className='text-2xl font-bold'>
                        {report.button1 || 0}
                      </div>
                    </div>
                    <div className='text-center'>
                      <div className='text-sm text-muted-foreground mb-1'>
                        Tlačítko 2
                      </div>
                      <div className='text-2xl font-bold'>
                        {report.button2 || 0}
                      </div>
                    </div>
                    <div className='text-center'>
                      <div className='text-sm text-muted-foreground mb-1'>
                        Tlačítko 3
                      </div>
                      <div className='text-2xl font-bold'>
                        {report.button3 || 0}
                      </div>
                    </div>
                    <div className='text-center'>
                      <div className='text-sm text-muted-foreground mb-1'>
                        Tlačítko 4
                      </div>
                      <div className='text-2xl font-bold'>
                        {report.button4 || 0}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
