import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { MatchResponse } from '@/lib/types/matching';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Helper function to calculate age from birthday
 */
function calculateAge(birthday: string): number {
  const birthDate = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
}

/**
 * Helper function to check if age falls within any preferred range
 */
function isAgeInRange(age: number, agePreferences: string[]): boolean {
  if (!agePreferences || agePreferences.length === 0) {
    return true; // No preference means all ages are acceptable
  }

  for (const range of agePreferences) {
    // Handle ranges like "5-8", "9-12", etc.
    const match = range.match(/(\d+)-(\d+)/);
    if (match) {
      const min = parseInt(match[1]);
      const max = parseInt(match[2]);
      if (age >= min && age <= max) {
        return true;
      }
    }
  }

  return false;
}

/**
 * GET /api/matchbox/match
 * Computes a donor-child match percentage
 *
 * Query Parameters:
 *   - donor_id: string or number (required)
 *   - child_id: string or number (required)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const donorId = searchParams.get('donor_id');
    const childId = searchParams.get('child_id');

    // Validate required parameters
    if (!donorId || !childId) {
      return NextResponse.json(
        { error: 'Both donor_id and child_id are required' },
        { status: 400 }
      );
    }

    // Fetch donor profile
    const { data: donorData, error: donorError } = await supabaseAdmin
      .from('profiles')
      .select('id, location, age_preference, interests')
      .eq('id', donorId)
      .eq('user_type', 'donor')
      .single();

    if (donorError || !donorData) {
      return NextResponse.json(
        { error: 'Donor not found' },
        { status: 404 }
      );
    }

    // Fetch child profile with organization location
    const { data: childData, error: childError } = await supabaseAdmin
      .from('children')
      .select(`
        id,
        birthday,
        interests,
        status,
        organization_id,
        profiles!children_organization_id_fkey (
          location
        )
      `)
      .eq('id', childId)
      .single();

    if (childError || !childData) {
      return NextResponse.json(
        { error: 'Child not found' },
        { status: 404 }
      );
    }

    // Calculate age from birthday
    const childAge = childData.birthday ? calculateAge(childData.birthday) : 0;

    // Hard Filter 1: Check if child is active
    if (childData.status !== 'active') {
      const response: MatchResponse = {
        donor_id: donorId,
        child_id: childId,
        match_percent: 0,
        reason: 'Child not eligible (inactive or out of preferred age range)'
      };
      return NextResponse.json(response);
    }

    // Hard Filter 2: Check age preference
    const agePreferences = donorData.age_preference || [];
    if (!isAgeInRange(childAge, agePreferences)) {
      const response: MatchResponse = {
        donor_id: donorId,
        child_id: childId,
        match_percent: 0,
        reason: 'Child not eligible (inactive or out of preferred age range)'
      };
      return NextResponse.json(response);
    }

    // Compute Match Score
    const interestWeight = 10;
    const locationWeight = 5;

    const donorInterests = donorData.interests || [];
    const childInterests = childData.interests || [];

    // Calculate shared interests
    const sharedInterests = donorInterests.filter((interest: string) =>
      childInterests.includes(interest)
    );

    let score = sharedInterests.length * interestWeight;

    // Check location match
    // Get organization location from the joined profiles table
    const orgProfile = childData.profiles as { location?: string } | null;
    const orgLocation = orgProfile?.location;
    const donorLocation = donorData.location;

    const locationMatch = orgLocation && donorLocation && orgLocation === donorLocation;

    if (locationMatch) {
      score += locationWeight;
    }

    // Calculate max possible score
    const maxPossible = donorInterests.length * interestWeight + locationWeight;

    // Calculate match percentage
    const matchPercent = maxPossible > 0 ? Math.round((score / maxPossible) * 100) : 0;

    // Return success response
    const response: MatchResponse = {
      donor_id: donorId,
      child_id: childId,
      match_percent: matchPercent,
      shared_interests: sharedInterests,
      location_match: locationMatch
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error in matching API:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
