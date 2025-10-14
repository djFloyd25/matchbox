import { User } from '@supabase/supabase-js'

export interface Profile {
  id: string
  email: string
  user_type: 'donor' | 'organization'
  full_name?: string
  organization_name?: string
  created_at: string
  onboarding_completed?: boolean
}

/**
 * Centralized redirect logic based on user authentication and profile state
 * This is the single source of truth for where users should be redirected
 */
export function getRedirectPath(
  user: User | null,
  profile: Profile | null,
  currentPath: string
): string | null {
  const isAuthPage = currentPath === '/login' || currentPath === '/signup'
  const isPublicPage = currentPath === '/'
  const isOnboardingPage = currentPath === '/onboarding'
  const isFeedPage = currentPath === '/feed'
  const isDashboardPage = currentPath.startsWith('/dashboard')

  // Not authenticated
  if (!user) {
    // Allow auth pages and public pages
    if (isAuthPage || isPublicPage) {
      return null
    }
    // Redirect to login for all protected pages
    return '/login'
  }

  // Authenticated but no profile
  if (!profile) {
    // This shouldn't happen, but redirect to login to be safe
    return '/login'
  }

  // Authenticated with profile
  if (user && profile) {
    // If on auth pages, redirect away
    if (isAuthPage) {
      if (!profile.onboarding_completed) {
        return '/onboarding'
      }
      return profile.user_type === 'donor' ? '/feed' : '/dashboard'
    }

    // If on public page, redirect to appropriate page
    if (isPublicPage) {
      if (!profile.onboarding_completed) {
        return '/onboarding'
      }
      return profile.user_type === 'donor' ? '/feed' : '/dashboard'
    }

    // Onboarding not completed - must complete it first
    if (!profile.onboarding_completed) {
      if (isOnboardingPage) {
        return null // Allow access to onboarding
      }
      return '/onboarding'
    }

    // Onboarding completed - route based on user type
    if (profile.user_type === 'donor') {
      // Donors should access feed, not dashboard
      if (isDashboardPage) {
        return '/feed'
      }
      // Allow feed and onboarding (already completed)
      return null
    }

    if (profile.user_type === 'organization') {
      // Organizations should access dashboard, not feed
      if (isFeedPage) {
        return '/dashboard'
      }
      // Allow dashboard and onboarding (already completed)
      return null
    }
  }

  // Default: no redirect needed
  return null
}
