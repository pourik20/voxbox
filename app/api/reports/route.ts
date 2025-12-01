import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'
import type { ReportInsert } from '@/types/database'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    console.log('Received report data:', body)

    // Validate required fields
    const reportData: ReportInsert = {
      box_id: body.box_id || null,
      button1: body.button1 || null,
      button2: body.button2 || null,
      button3: body.button3 || null,
      button4: body.button4 || null,
      timestamp: body.timestamp || null,
      fcount: body.fcount || null,
    }

    // Insert into Supabase
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('reports')
      .insert(reportData)
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { error: 'Chyba při ukládání dat' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json({ error: 'Neplatný formát dat' }, { status: 400 })
  }
}
