'use client'

import { useState } from 'react'
import {
  searchOperators,
  addOperatorToBox,
  removeOperatorFromBox,
  OperatorResult,
} from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { User, UserPlus, X, Search, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { DeleteAlertDialog } from '@/components/delete-alert-dialog'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface BoxOperatorsManagerProps {
  boxId: string
  initialOperators: OperatorResult[]
}

export function BoxOperatorsManager({
  boxId,
  initialOperators,
}: BoxOperatorsManagerProps) {
  const [operators, setOperators] = useState<OperatorResult[]>(initialOperators)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<OperatorResult[]>([])
  const [isSearching, setIsSearching] = useState(false)

  // Deleting state
  const [operatorToDelete, setOperatorToDelete] =
    useState<OperatorResult | null>(null)

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    if (query.length < 2) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const results = await searchOperators(query)
      // Filter out already added operators
      const filtered = results.filter(
        (r) => !operators.some((op) => op.id === r.id)
      )
      setSearchResults(filtered)
    } catch (error) {
      console.error(error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleAdd = async (operator: OperatorResult) => {
    try {
      const res = await addOperatorToBox(boxId, operator.id)
      if (res.error) {
        alert(res.error) // Simple feedback for now
        return
      }
      setOperators([...operators, operator])
      setIsSearchOpen(false)
      setSearchQuery('')
      setSearchResults([])
    } catch (error) {
      console.error(error)
    }
  }

  const handleRemove = async () => {
    if (!operatorToDelete) return
    try {
      const res = await removeOperatorFromBox(boxId, operatorToDelete.id)
      if (res.error) {
        alert(res.error)
        return
      }
      setOperators(operators.filter((op) => op.id !== operatorToDelete.id))
    } catch (error) {
      console.error(error)
    } finally {
      setOperatorToDelete(null)
    }
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h2 className='text-2xl font-bold'>Operátoři</h2>
        <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className='mr-2 h-4 w-4' />
              Přidat provozovatele
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Přidat provozovatele k boxu</DialogTitle>
              <DialogDescription>
                Vyhledejte uživatele s rolí Provozovatel.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-4 pt-4'>
              <div className='relative'>
                <Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
                <Input
                  placeholder='Hledat e-mail...'
                  className='pl-9'
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
              <div className='max-h-[200px] overflow-y-auto space-y-2'>
                {isSearching ? (
                  <div className='flex justify-center py-4'>
                    <Loader2 className='h-6 w-6 animate-spin text-muted-foreground' />
                  </div>
                ) : searchResults.length > 0 ? (
                  searchResults.map((result) => (
                    <div
                      key={result.id}
                      className='flex items-center justify-between p-2 rounded-md hover:bg-muted'
                    >
                      <div className='flex items-center gap-3'>
                        <Avatar className='h-8 w-8'>
                          <AvatarImage
                            src={`https://api.dicebear.com/7.x/initials/svg?seed=${result.email}`}
                          />
                          <AvatarFallback>
                            <User className='h-4 w-4' />
                          </AvatarFallback>
                        </Avatar>
                        <span className='text-sm font-medium'>
                          {result.email}
                        </span>
                      </div>
                      <Button size='sm' onClick={() => handleAdd(result)}>
                        Přidat
                      </Button>
                    </div>
                  ))
                ) : searchQuery.length >= 2 ? (
                  <p className='text-sm text-center text-muted-foreground py-4'>
                    Žádní operátoři nenalezeni.
                  </p>
                ) : null}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {operators.length === 0 ? (
          <div className='col-span-full py-8 text-center text-muted-foreground border rounded-lg border-dashed'>
            K tomuto boxu nejsou přiřazeni žádní operátoři.
          </div>
        ) : (
          operators.map((op) => (
            <Card key={op.id}>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <div className='flex items-center gap-3'>
                  <Avatar>
                    <AvatarImage
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${op.email}`}
                    />
                    <AvatarFallback>
                      <User className='h-4 w-4' />
                    </AvatarFallback>
                  </Avatar>
                  <div className='flex flex-col'>
                    <span className='text-sm font-medium'>{op.email}</span>
                    <span className='text-xs text-muted-foreground'>
                      Provozovatel
                    </span>
                  </div>
                </div>
                <Button
                  variant='ghost'
                  size='icon'
                  className='text-destructive hover:text-destructive hover:bg-destructive/10'
                  onClick={() => setOperatorToDelete(op)}
                >
                  <X className='h-4 w-4' />
                </Button>
              </CardHeader>
            </Card>
          ))
        )}
      </div>

      <DeleteAlertDialog
        open={!!operatorToDelete}
        onOpenChange={(open) => !open && setOperatorToDelete(null)}
        title='Odebrat provozovatele?'
        description={
          <>
            Opravdu chcete odebrat provozovatele{' '}
            <b>{operatorToDelete?.email}</b>? Ztratí přístup k událostem tohoto
            boxu.
          </>
        }
        onConfirm={handleRemove}
      />
    </div>
  )
}
