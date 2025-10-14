'use client'

import { useRouter } from 'next/navigation'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/contexts/AuthContext'
import { supabase } from '@/lib/supabase-client'

interface ProfileDialogProps {
  children: React.ReactNode
}

export default function ProfileDialog({ children }: ProfileDialogProps) {
  const router = useRouter()
  const { profile } = useAuth()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="bg-gray-900 border-gray-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl">Profile</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Name</label>
            <p className="text-white text-lg">{profile?.full_name || profile?.organization_name}</p>
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Email</label>
            <p className="text-white text-lg">{profile?.email}</p>
          </div>
          <Button
            onClick={handleSignOut}
            variant="destructive"
            className="w-full mt-4"
          >
            Sign Out
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
