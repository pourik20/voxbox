'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FaGithub } from 'react-icons/fa6'
import { signInWithGitHub, signInWithEmail } from '../actions'

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleEmailSignIn = async (formData: FormData) => {
    setIsLoading(true)
    setError(null)
    const result = await signInWithEmail(formData)
    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
  }

  const handleGitHubSignIn = async () => {
    setIsLoading(true)
    setError(null)
    await signInWithGitHub()
  }

  return (
    <div className='flex min-h-screen items-center justify-center p-4'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <CardTitle className='text-2xl font-bold'>Přihlášení</CardTitle>
          <CardDescription>
            Přihlaste se ke svému účtu, abyste mohli pokračovat
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          {error && (
            <div className='rounded-md bg-destructive/15 p-3 text-sm text-destructive'>
              {error}
            </div>
          )}

          <form action={handleEmailSignIn} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='email'>Email</Label>
              <Input
                id='email'
                name='email'
                type='email'
                placeholder='jmeno@mail.com'
                required
                disabled={isLoading}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='password'>Heslo</Label>
              <Input
                id='password'
                name='password'
                type='password'
                required
                disabled={isLoading}
              />
            </div>
            <Button className='w-full' type='submit' disabled={isLoading}>
              {isLoading ? 'Přihlašování...' : 'Přihlásit'}
            </Button>
          </form>

          <div className='relative'>
            <div className='absolute inset-0 flex items-center'>
              <span className='w-full border-t' />
            </div>
            <div className='relative flex justify-center text-xs uppercase'>
              <span className='bg-background px-2 text-muted-foreground'>
                Nebo pokračujte pomocí
              </span>
            </div>
          </div>

          <Button
            variant='outline'
            className='w-full'
            onClick={handleGitHubSignIn}
            disabled={isLoading}
          >
            <FaGithub className='mr-2 h-5 w-5' />
            Přihlásit přes GitHub
          </Button>
        </CardContent>
        <CardFooter className='flex justify-center'>
          <p className='text-sm text-muted-foreground'>
            Nemáte účet?{' '}
            <Link
              href='/auth/register'
              className='font-medium text-primary hover:underline'
            >
              Zaregistrujte se
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
