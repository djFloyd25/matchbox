import { createServerSupabaseClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'

/**
 * Auth callback handler for email verification and OAuth
 * Handles the token exchange after user clicks verification email
 */
export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createServerSupabaseClient()

    // Exchange the code for a session
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error('[Auth Callback] Error exchanging code:', error)
      // Redirect to login with error
      return NextResponse.redirect(new URL('/login?error=verification_failed', requestUrl.origin))
    }

    // Successfully verified - redirect to home, middleware will handle routing
    return NextResponse.redirect(new URL(next, requestUrl.origin))
  }

  // No code provided, redirect to home
  return NextResponse.redirect(new URL('/', requestUrl.origin))
}
