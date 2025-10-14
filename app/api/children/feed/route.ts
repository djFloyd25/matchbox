import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import pool from '@/lib/db';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

interface Child {
  id: number;
  first_name: string;
  age: number;
  gender: string;
  birthday: string;
  state_location: string;
  grade_level: string;
  bio: string;
  ethnicity: string;
  interests: string[];
  status: string;
  organization_id: number;
  match_score: number;
  assigned_toy_id?: string;
  assigned_toy_title?: string;
  assigned_toy_price?: number;
  assigned_toy_image_url?: string;
  assigned_toy_link?: string;
  assigned_toy_source?: string;
  assigned_at?: string;
  note_url?: string;
}

/**
 * Calculate days until next birthday
 */
function daysUntilNextBirthday(birthday: string): number {
  const today = new Date();
  const birthDate = new Date(birthday);

  // Set the birth date to this year
  const nextBirthday = new Date(
    today.getFullYear(),
    birthDate.getMonth(),
    birthDate.getDate()
  );

  // If birthday already passed this year, use next year
  if (nextBirthday < today) {
    nextBirthday.setFullYear(today.getFullYear() + 1);
  }

  // Calculate difference in days
  const diffTime = nextBirthday.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}

/**
 * Parse age preference to get min and max age
 */
function parseAgePreference(agePreferences: string[]): { minAge: number; maxAge: number } {
  if (!agePreferences || agePreferences.length === 0) {
    return { minAge: 0, maxAge: 18 }; // Default range if no preference
  }

  let minAge = 18;
  let maxAge = 0;

  for (const range of agePreferences) {
    const match = range.match(/(\d+)-(\d+)/);
    if (match) {
      const min = parseInt(match[1]);
      const max = parseInt(match[2]);
      minAge = Math.min(minAge, min);
      maxAge = Math.max(maxAge, max);
    }
  }

  return { minAge, maxAge };
}

/**
 * GET /api/children/feed
 * Fetches relevant children sorted by upcoming birthday with pagination
 *
 * Query Parameters:
 *   - donor_id: string (required) - The ID of the donor
 *   - offset: number (optional) - Number of records to skip (default: 0)
 *   - limit: number (optional) - Number of records to return (default: 20, max: 100)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const donorId = searchParams.get('donor_id');
    const offset = parseInt(searchParams.get('offset') || '0', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100);

    if (!donorId) {
      return NextResponse.json(
        { error: 'donor_id is required' },
        { status: 400 }
      );
    }

    // Fetch donor profile from Supabase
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

    const donorInterests = donorData.interests || [];
    const donorState = donorData.location || '';
    const agePreferences = donorData.age_preference || [];

    // Log donor preferences for debugging
    console.log('Donor preferences:', {
      donorId,
      donorState,
      donorInterests,
      agePreferences
    });

    // Parse age preferences to get min and max age
    const { minAge, maxAge } = parseAgePreference(agePreferences);

    console.log('Parsed age range:', { minAge, maxAge });

    // Build the interest matching cases dynamically
    const interestCases = donorInterests
      .map((interest: string, index: number) => `CASE WHEN $${index + 4} = ANY(interests) THEN 10 ELSE 0 END`)
      .join(' + ');

    // Calculate parameter indices for LIMIT and OFFSET
    const limitParamIndex = 4 + donorInterests.length;
    const offsetParamIndex = limitParamIndex + 1;

    // Build the SQL query with dynamic interest matching and pagination
    const query = `
      SELECT
        *,
        (
          CASE
            WHEN state_location = $1 THEN 5
            ELSE 0
          END
          ${interestCases ? '+' : ''}
          ${interestCases ? `(${interestCases})` : '0'}
        ) AS match_score
      FROM
        children
      WHERE
        status = 'active'
        AND age BETWEEN $2 AND $3
      ORDER BY
        match_score DESC
      LIMIT
        $${limitParamIndex}
      OFFSET
        $${offsetParamIndex}
    `;

    // Build query parameters: [donorState, minAge, maxAge, ...donorInterests, limit, offset]
    const queryParams = [donorState, minAge, maxAge, ...donorInterests, limit, offset];

    console.log('SQL Query:', query);
    console.log('Query Parameters:', queryParams);

    // Execute the query
    const result = await pool.query<Child>(query, queryParams);

    console.log(`Found ${result.rows.length} children matching criteria`);

    const children = result.rows;

    // Log a sample of children to debug state distribution
    if (children.length > 0) {
      const stateCounts = children.reduce((acc, child) => {
        acc[child.state_location] = (acc[child.state_location] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      console.log('State distribution:', stateCounts);
    }

    // Add days until birthday and sort by closest birthday
    const childrenWithBirthdayInfo = children
      .map((child) => ({
        ...child,
        daysUntilBirthday: daysUntilNextBirthday(child.birthday),
      }))
      .sort((a, b) => a.daysUntilBirthday - b.daysUntilBirthday);

    // Check if there are more results by checking if we got the full limit
    const hasMore = childrenWithBirthdayInfo.length === limit;

    return NextResponse.json({
      children: childrenWithBirthdayInfo,
      count: childrenWithBirthdayInfo.length,
      hasMore,
      offset,
      limit,
    });

  } catch (error) {
    console.error('Error in children feed API:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
