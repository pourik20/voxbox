import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AlertCircle } from 'lucide-react'

export default function AuthErrorPage() {
  return (
    <div className='flex min-h-screen items-center justify-center p-4'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <div className='flex justify-center mb-4'>
            <div className='rounded-full bg-destructive/10 p-3'>
              <AlertCircle className='h-6 w-6 text-destructive' />
            </div>
          </div>
          <CardTitle className='text-2xl font-bold text-center'>
            Authentication Error
          </CardTitle>
          <CardDescription className='text-center'>
            There was a problem signing you in.
          </CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col items-center gap-4'>
          <p className='text-sm text-muted-foreground text-center'>
            Please try again. If the problem persists, contact support.
          </p>
          <Button asChild>
            <Link href='/auth/login'>Back to Login</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
