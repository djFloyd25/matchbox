import { supabase } from '@/lib/supabase-client'
import {
  Child,
  CreateChildData,
  UpdateChildData,
  GiftRequest,
  CreateGiftRequestData,
  UpdateGiftRequestData,
  ChildWithGifts,
  OrganizationStats,
  ChildFilters,
  ChildSortOptions,
  GiftFilters,
  GiftSortOptions,
} from '@/lib/types/organization'

/**
 * API Client for Organization Dashboard Operations
 * Handles all database interactions for children and gift management
 */
export class OrganizationAPI {
  // ============================================
  // CHILDREN CRUD OPERATIONS
  // ============================================

  /**
   * Get all children for an organization with optional filtering and sorting
   */
  static async getChildren(
    organizationId: string,
    filters?: ChildFilters,
    sort?: ChildSortOptions
  ): Promise<Child[]> {
    let query = supabase
      .from('children')
      .select('*')
      .eq('organization_id', organizationId)

    // Apply filters
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    if (filters?.minAge) {
      query = query.gte('age', filters.minAge)
    }
    if (filters?.maxAge) {
      query = query.lte('age', filters.maxAge)
    }
    if (filters?.gradeLevel) {
      query = query.eq('grade_level', filters.gradeLevel)
    }
    if (filters?.searchQuery) {
      query = query.ilike('first_name', `%${filters.searchQuery}%`)
    }
    if (filters?.interests && filters.interests.length > 0) {
      query = query.overlaps('interests', filters.interests)
    }

    // Apply sorting
    if (sort) {
      query = query.order(sort.field, { ascending: sort.direction === 'asc' })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query

    if (error) throw error
    return data as Child[]
  }

  /**
   * Get a single child by ID
   */
  static async getChild(childId: string): Promise<Child | null> {
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .eq('id', childId)
      .single()

    if (error) throw error
    return data as Child
  }

  /**
   * Create a new child
   */
  static async createChild(
    organizationId: string,
    childData: CreateChildData
  ): Promise<Child> {
    const { data, error } = await supabase
      .from('children')
      .insert({
        organization_id: organizationId,
        ...childData,
      })
      .select()
      .single()

    if (error) throw error
    return data as Child
  }

  /**
   * Update an existing child
   */
  static async updateChild(
    childId: string,
    updates: UpdateChildData
  ): Promise<Child> {
    const { data, error } = await supabase
      .from('children')
      .update(updates)
      .eq('id', childId)
      .select()
      .single()

    if (error) throw error
    return data as Child
  }

  /**
   * Delete a child (will cascade delete all gift requests)
   */
  static async deleteChild(childId: string): Promise<void> {
    const { error } = await supabase
      .from('children')
      .delete()
      .eq('id', childId)

    if (error) throw error
  }

  // ============================================
  // GIFT REQUESTS CRUD OPERATIONS
  // ============================================

  /**
   * Get all gift requests for a child
   */
  static async getGiftRequests(
    childId: string,
    filters?: GiftFilters,
    sort?: GiftSortOptions
  ): Promise<GiftRequest[]> {
    let query = supabase
      .from('gift_requests')
      .select('*')
      .eq('child_id', childId)

    // Apply filters
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    if (filters?.priority) {
      query = query.eq('priority', filters.priority)
    }
    if (filters?.category) {
      query = query.eq('category', filters.category)
    }
    if (filters?.minPrice) {
      query = query.gte('estimated_price', filters.minPrice)
    }
    if (filters?.maxPrice) {
      query = query.lte('estimated_price', filters.maxPrice)
    }
    if (filters?.searchQuery) {
      query = query.or(
        `item_name.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`
      )
    }

    // Apply sorting
    if (sort) {
      query = query.order(sort.field, { ascending: sort.direction === 'asc' })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query

    if (error) throw error
    return data as GiftRequest[]
  }

  /**
   * Get all gift requests for an organization (across all children)
   */
  static async getAllGiftRequests(
    organizationId: string,
    filters?: GiftFilters,
    sort?: GiftSortOptions
  ): Promise<GiftRequest[]> {
    // First get all child IDs for this organization
    const { data: children, error: childrenError } = await supabase
      .from('children')
      .select('id')
      .eq('organization_id', organizationId)

    if (childrenError) throw childrenError

    const childIds = children?.map((c) => c.id) || []

    if (childIds.length === 0) return []

    let query = supabase
      .from('gift_requests')
      .select('*')
      .in('child_id', childIds)

    // Apply filters
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    if (filters?.priority) {
      query = query.eq('priority', filters.priority)
    }
    if (filters?.category) {
      query = query.eq('category', filters.category)
    }
    if (filters?.minPrice) {
      query = query.gte('estimated_price', filters.minPrice)
    }
    if (filters?.maxPrice) {
      query = query.lte('estimated_price', filters.maxPrice)
    }
    if (filters?.childId) {
      query = query.eq('child_id', filters.childId)
    }

    // Apply sorting
    if (sort) {
      query = query.order(sort.field, { ascending: sort.direction === 'asc' })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query

    if (error) throw error
    return data as GiftRequest[]
  }

  /**
   * Create a new gift request
   */
  static async createGiftRequest(
    giftData: CreateGiftRequestData
  ): Promise<GiftRequest> {
    const { data, error } = await supabase
      .from('gift_requests')
      .insert(giftData)
      .select()
      .single()

    if (error) throw error
    return data as GiftRequest
  }

  /**
   * Update an existing gift request
   */
  static async updateGiftRequest(
    giftId: string,
    updates: UpdateGiftRequestData
  ): Promise<GiftRequest> {
    const { data, error } = await supabase
      .from('gift_requests')
      .update(updates)
      .eq('id', giftId)
      .select()
      .single()

    if (error) throw error
    return data as GiftRequest
  }

  /**
   * Delete a gift request
   */
  static async deleteGiftRequest(giftId: string): Promise<void> {
    const { error } = await supabase
      .from('gift_requests')
      .delete()
      .eq('id', giftId)

    if (error) throw error
  }

  // ============================================
  // COMBINED QUERIES
  // ============================================

  /**
   * Get all children with their gift requests
   */
  static async getChildrenWithGifts(
    organizationId: string
  ): Promise<ChildWithGifts[]> {
    const { data, error } = await supabase
      .from('children')
      .select(`
        *,
        gift_requests (*)
      `)
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as ChildWithGifts[]
  }

  /**
   * Get a child with their gift requests
   */
  static async getChildWithGifts(childId: string): Promise<ChildWithGifts | null> {
    const { data, error } = await supabase
      .from('children')
      .select(`
        *,
        gift_requests (*)
      `)
      .eq('id', childId)
      .single()

    if (error) throw error
    return data as ChildWithGifts
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  /**
   * Get organization dashboard statistics
   */
  static async getStats(organizationId: string): Promise<OrganizationStats> {
    // Get children stats
    const { data: children, error: childrenError } = await supabase
      .from('children')
      .select('id, status')
      .eq('organization_id', organizationId)

    if (childrenError) throw childrenError

    const totalChildren = children?.length || 0
    const activeChildren = children?.filter(c => c.status === 'active').length || 0
    const inactiveChildren = children?.filter(c => c.status === 'inactive').length || 0
    const matchedChildren = children?.filter(c => c.status === 'matched').length || 0

    // Get gift stats
    const childIds = children?.map(c => c.id) || []
    let totalGifts = 0
    let pendingGifts = 0
    let claimedGifts = 0
    let fulfilledGifts = 0
    let totalGiftValue = 0

    if (childIds.length > 0) {
      const { data: gifts, error: giftsError } = await supabase
        .from('gift_requests')
        .select('status, estimated_price')
        .in('child_id', childIds)

      if (giftsError) throw giftsError

      totalGifts = gifts?.length || 0
      pendingGifts = gifts?.filter(g => g.status === 'pending').length || 0
      claimedGifts = gifts?.filter(g => g.status === 'claimed').length || 0
      fulfilledGifts = gifts?.filter(g => g.status === 'fulfilled').length || 0
      totalGiftValue = gifts?.reduce((sum, g) => sum + (Number(g.estimated_price) || 0), 0) || 0
    }

    const averageGiftPrice = totalGifts > 0 ? totalGiftValue / totalGifts : 0

    return {
      totalChildren,
      activeChildren,
      inactiveChildren,
      matchedChildren,
      totalGifts,
      pendingGifts,
      claimedGifts,
      fulfilledGifts,
      totalGiftValue,
      averageGiftPrice,
    }
  }

  // ============================================
  // IMAGE UPLOAD
  // ============================================

  /**
   * Upload an image to Supabase Storage
   */
  static async uploadImage(
    userId: string,
    file: File,
    folder: 'children' | 'gifts'
  ): Promise<string> {
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}/${folder}/${Date.now()}.${fileExt}`

    const { error } = await supabase.storage
      .from('matchbox-images')
      .upload(fileName, file)

    if (error) throw error

    const { data } = supabase.storage
      .from('matchbox-images')
      .getPublicUrl(fileName)

    return data.publicUrl
  }

  /**
   * Delete an image from Supabase Storage
   */
  static async deleteImage(imageUrl: string): Promise<void> {
    // Extract file path from URL
    const url = new URL(imageUrl)
    const pathParts = url.pathname.split('/')
    const fileName = pathParts.slice(pathParts.indexOf('matchbox-images') + 1).join('/')

    const { error } = await supabase.storage
      .from('matchbox-images')
      .remove([fileName])

    if (error) throw error
  }
}
