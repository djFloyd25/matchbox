'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase-client'
import { UserType } from '@/lib/types/auth'
import { SignupForm } from '@/components/SignupForm'

export default function SignUpPage() {
  const router = useRouter()
  const userType: UserType = 'donor'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const organizationName = ''
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            user_type: userType,
            full_name: fullName,
            organization_name: undefined,
          },
        },
      })

      if (error) {
        setError(error.message)
        setLoading(false)
      } else {
        // Success - redirect to login
        router.push('/login')
      }
    } catch {
      setError('An unexpected error occurred')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f0eee6]">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#f0eee6]">
        <div className="w-full px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <Link href="/">
                <h1 className="text-2xl font-bold text-black cursor-pointer">Matchbox</h1>
              </Link>
            </div>
            <div className="flex items-center gap-6">
              <Link
                href="/login"
                className="inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-lg text-gray-700 bg-white border-2 border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8 pt-32">
        <div className="max-w-md w-full">
          <SignupForm
            email={email}
            password={password}
            confirmPassword={confirmPassword}
            fullName={fullName}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
            onConfirmPasswordChange={setConfirmPassword}
            onFullNameChange={setFullName}
            onSubmit={handleSubmit}
            error={error}
            loading={loading}
          />
        </div>
      </div>
    </div>
  )
}
