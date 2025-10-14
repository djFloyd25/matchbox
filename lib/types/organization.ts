// Types for Organization Dashboard Features

export type ChildStatus = 'active' | 'inactive' | 'matched'
export type GiftPriority = 'low' | 'medium' | 'high'
export type GiftStatus = 'pending' | 'claimed' | 'fulfilled'
export type GiftCategory = 'toy' | 'book' | 'clothing' | 'school supplies' | 'electronics' | 'sports' | 'other'

// ============================================
// CHILD/STUDENT TYPES
// ============================================

export interface Child {
  id: string
  organization_id: string
  first_name: string
  birthday?: string // ISO date string (YYYY-MM-DD) for birthday matching - optional for backwards compatibility
  gender?: string
  grade_level?: string
  bio?: string
  photo_url?: string
  drawing_url?: string // URL to child's drawing (shown to donors)
  interests?: string[]
  created_at: string
  updated_at: string
  status: ChildStatus
}

export interface CreateChildData {
  first_name: string
  birthday: string // ISO date string (YYYY-MM-DD)
  gender?: string
  grade_level?: string
  bio?: string
  photo_url?: string
  drawing_url?: string
  interests?: string[]
  status?: ChildStatus
}

export interface UpdateChildData {
  first_name?: string
  birthday?: string // ISO date string (YYYY-MM-DD)
  gender?: string
  grade_level?: string
  bio?: string
  photo_url?: string
  drawing_url?: string
  interests?: string[]
  status?: ChildStatus
}

// ============================================
// GIFT REQUEST TYPES
// ============================================

export interface GiftRequest {
  id: string
  child_id: string
  item_name: string
  description?: string
  category?: GiftCategory
  estimated_price?: number
  priority: GiftPriority
  url?: string
  image_url?: string
  status: GiftStatus
  claimed_by?: string
  claimed_at?: string
  fulfilled_at?: string
  created_at: string
  updated_at: string
}

export interface CreateGiftRequestData {
  child_id: string
  item_name: string
  description?: string
  category?: GiftCategory
  estimated_price?: number
  priority?: GiftPriority
  url?: string
  image_url?: string
}

export interface UpdateGiftRequestData {
  item_name?: string
  description?: string
  category?: GiftCategory
  estimated_price?: number
  priority?: GiftPriority
  url?: string
  image_url?: string
  status?: GiftStatus
  claimed_by?: string
  claimed_at?: string
  fulfilled_at?: string
}

// ============================================
// COMBINED TYPES
// ============================================

export interface ChildWithGifts extends Child {
  gift_requests: GiftRequest[]
}

export interface GiftRequestWithChild extends GiftRequest {
  child: Child
}

// ============================================
// STATISTICS TYPES
// ============================================

export interface OrganizationStats {
  totalChildren: number
  activeChildren: number
  inactiveChildren: number
  matchedChildren: number
  totalGifts: number
  pendingGifts: number
  claimedGifts: number
  fulfilledGifts: number
  totalGiftValue: number
  averageGiftPrice: number
}

export interface DashboardActivity {
  id: string
  type: 'child_added' | 'gift_added' | 'gift_claimed' | 'gift_fulfilled'
  message: string
  timestamp: string
  child_name?: string
  gift_name?: string
  donor_name?: string
}

// ============================================
// FILTER/SORT TYPES
// ============================================

export interface ChildFilters {
  status?: ChildStatus
  minAge?: number
  maxAge?: number
  birthdayMonth?: number // 1-12 for birthday month filtering
  gradeLevel?: string
  interests?: string[]
  searchQuery?: string
}

export interface ChildSortOptions {
  field: 'first_name' | 'birthday' | 'created_at' | 'updated_at'
  direction: 'asc' | 'desc'
}

export interface GiftFilters {
  status?: GiftStatus
  priority?: GiftPriority
  category?: GiftCategory
  minPrice?: number
  maxPrice?: number
  childId?: string
  searchQuery?: string
}

export interface GiftSortOptions {
  field: 'item_name' | 'estimated_price' | 'created_at' | 'priority'
  direction: 'asc' | 'desc'
}

// ============================================
// BULK IMPORT TYPES
// ============================================

export interface BulkImportResult {
  success: number
  failed: number
  errors: Array<{
    row: number
    error: string
    data: unknown
  }>
}

export interface CSVChildRow {
  first_name: string
  birthday: string // Date string (YYYY-MM-DD)
  gender?: string
  grade_level?: string
  bio?: string
  interests?: string // Comma-separated
  status?: string
}

// ============================================
// FORM VALIDATION TYPES
// ============================================

export interface ChildFormErrors {
  first_name?: string
  birthday?: string
  gender?: string
  grade_level?: string
  bio?: string
  photo_url?: string
  interests?: string
  general?: string
}

export interface GiftFormErrors {
  item_name?: string
  description?: string
  category?: string
  estimated_price?: string
  priority?: string
  url?: string
  image_url?: string
  general?: string
}

// ============================================
// UI STATE TYPES
// ============================================

export interface ChildCardProps {
  child: Child
  giftCount?: number
  onEdit?: (child: Child) => void
  onDelete?: (childId: string) => void
  onViewDetails?: (childId: string) => void
}

export interface GiftCardProps {
  gift: GiftRequest
  child?: Child
  showChild?: boolean
  onEdit?: (gift: GiftRequest) => void
  onDelete?: (giftId: string) => void
  onClaim?: (giftId: string) => void
  onMarkFulfilled?: (giftId: string) => void
}

export interface DashboardView {
  view: 'overview' | 'children' | 'gifts' | 'analytics'
  childrenView?: 'grid' | 'list'
  giftsView?: 'grid' | 'list' | 'table'
}
