import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createMiddlewareSupabaseClient } from '@/lib/supabase-server'
import { getRedirectPath, type Profile } from '@/lib/auth/redirect'

/**
 * Middleware for server-side authentication and authorization
 * Runs on every request to protected routes
 */
export async function middleware(request: NextRequest) {
  try {
    const { supabase, response } = createMiddlewareSupabaseClient(request)

    // Refresh session if it exists
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Fetch profile if user exists
    let profile: Profile | null = null
    if (user) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      if (error) {
        console.error('[Middleware] Error fetching profile:', error)
      }
      profile = data
    }

    // Get redirect path based on current path and auth state
    const currentPath = request.nextUrl.pathname
    const redirectPath = getRedirectPath(user, profile, currentPath)

    console.log('[Middleware]', {
      currentPath,
      hasUser: !!user,
      hasProfile: !!profile,
      userType: profile?.user_type,
      onboardingCompleted: profile?.onboarding_completed,
      redirectPath
    })

    // If redirect is needed, perform it
    if (redirectPath) {
      const redirectUrl = request.nextUrl.clone()
      redirectUrl.pathname = redirectPath
      return NextResponse.redirect(redirectUrl)
    }

    // No redirect needed, continue with the response
    return response
  } catch (error) {
    console.error('[Middleware] Unexpected error:', error)
    // On error, allow request to continue
    return NextResponse.next()
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     * - api routes (they handle their own auth)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|api).*)',
  ],
}
