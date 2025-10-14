'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase-client'
import { LoginForm } from '@/components/login-form'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
        setLoading(false)
      } else if (data.session) {
        // Success - wait a moment for cookies to be set, then redirect
        await new Promise(resolve => setTimeout(resolve, 100))
        window.location.href = '/'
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
                href="/signup"
                className="inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-lg text-white bg-[#4B9CD3] hover:bg-[#3A7BA8] transition-colors"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8 pt-32">
        <div className="max-w-md w-full">
          <LoginForm
            email={email}
            password={password}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
            onSubmit={handleSubmit}
            error={error}
            loading={loading}
          />
        </div>
      </div>
    </div>
  )
}
