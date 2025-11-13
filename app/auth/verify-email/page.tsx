import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Mail } from 'lucide-react'

export default function VerifyEmailPage() {
  return (
    <div className='flex min-h-screen items-center justify-center p-4'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <div className='flex justify-center mb-4'>
            <div className='rounded-full bg-primary/10 p-3'>
              <Mail className='h-6 w-6 text-primary' />
            </div>
          </div>
          <CardTitle className='text-2xl font-bold text-center'>
            Zkontrolujte svůj e-mail.
          </CardTitle>
          <CardDescription className='text-center'>
            Poslali jsme vám ověřovací odkaz, abyste dokončili registraci.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className='text-sm text-muted-foreground text-center'>
            Klikněte na odkaz v e-mailu, abyste ověřili svůj účet a začali.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
