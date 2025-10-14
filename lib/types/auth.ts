export type UserType = 'donor' | 'organization'

export interface UserProfile {
  id: string
  email: string
  user_type: UserType
  full_name?: string
  organization_name?: string
  created_at: string
  onboarding_completed?: boolean
  location?: string
  // Donor fields
  budget_range?: string
  age_preference?: string[]
  interests?: string[]
  // Organization fields
  organization_type?: string
  children_count?: string
  verification_status?: string
}

export interface SignUpData {
  email: string
  password: string
  userType: UserType
  fullName?: string
  organizationName?: string
}

export interface LoginData {
  email: string
  password: string
}