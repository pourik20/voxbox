import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Activity, BarChart3, Box } from 'lucide-react'

export default function Home() {
  return (
    <div className='min-h-screen'>
      {/* Hero Section */}
      <section className='container mx-auto px-4 py-16 text-center'>
        <h1 className='text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl mb-4'>
          Vítejte ve <span className='text-primary'>voxBox</span>
        </h1>
        <p className='text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-12'>
          Mobilní IoT systém pro rychlý a anonymní sběr zpětné vazby
          prostřednictvím zařízení s fyzickými tlačítky
        </p>

        {/* Feature Cards */}
        <div className='grid md:grid-cols-3 gap-6 max-w-6xl mx-auto'>
          {/* Real-time Feedback */}
          <Card className='text-left hover:shadow-lg transition-shadow'>
            <CardHeader>
              <div className='w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4'>
                <Activity className='w-6 h-6 text-primary' />
              </div>
              <CardTitle>Real-time Dashboard</CardTitle>
              <CardDescription>
                Sledujte zpětnou vazbu v reálném čase s okamžitým přenosem dat
                ze zařízení
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-muted-foreground'>
                Grafy se aktualizují automaticky s každým stiskem tlačítka na
                vašem zařízení
              </p>
            </CardContent>
          </Card>

          {/* Data Visualization */}
          <Card className='text-left hover:shadow-lg transition-shadow'>
            <CardHeader>
              <div className='w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4'>
                <BarChart3 className='w-6 h-6 text-primary' />
              </div>
              <CardTitle>Analýza a Export</CardTitle>
              <CardDescription>
                Historické analýzy s možností exportu dat do CSV a PDF formátu
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-muted-foreground'>
                Vizualizujte své data pomocí sloupcových a koláčových grafů
              </p>
            </CardContent>
          </Card>

          {/* Device Management */}
          <Card className='text-left hover:shadow-lg transition-shadow'>
            <CardHeader>
              <div className='w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4'>
                <Box className='w-6 h-6 text-primary' />
              </div>
              <CardTitle>Správa Zařízení</CardTitle>
              <CardDescription>
                Jednoduché zapůjčení a správa IoT zařízení pro sběr anonymní
                zpětné vazby
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-muted-foreground'>
                Definujte vlastní kategorie odpovědí pro každé zařízení
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
