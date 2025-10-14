import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: Request) {
  try {
    console.log('=== Onboarding API Request ===');

    const body = await request.json();
    console.log('Request body:', JSON.stringify(body, null, 2));

    const { userId, onboardingData } = body;
    console.log('Extracted - userId:', userId);
    console.log('Extracted - onboardingData:', JSON.stringify(onboardingData, null, 2));

    if (!userId) {
      console.error('Missing userId in request');
      return NextResponse.json(
        { error: 'User ID is required', details: 'userId field is missing or empty' },
        { status: 400 }
      );
    }

    // Prepare the profile data based on user type
    const profileData: {
      user_type: string;
      location: string;
      onboarding_completed: boolean;
      budget_range?: string;
      age_preference?: string[];
      interests?: string[];
      organization_name?: string;
      organization_type?: string;
      children_count?: string;
      verification_status?: string;
    } = {
      user_type: onboardingData.userType,
      location: onboardingData.location,
      onboarding_completed: true,
    };

    if (onboardingData.userType === 'donor') {
      profileData.budget_range = onboardingData.budgetRange;
      profileData.age_preference = onboardingData.agePreference;
      profileData.interests = onboardingData.interests;
    } else if (onboardingData.userType === 'organization') {
      profileData.organization_name = onboardingData.organizationName;
      profileData.organization_type = onboardingData.organizationType;
      profileData.children_count = onboardingData.childrenCount;
      profileData.verification_status = onboardingData.verificationStatus;
    }

    console.log('Profile data to update:', JSON.stringify(profileData, null, 2));

    // Update the user's profile in the profiles table
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(profileData)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('Supabase error updating profile:');
      console.error('  Error code:', error.code);
      console.error('  Error message:', error.message);
      console.error('  Error details:', error.details);
      console.error('  Error hint:', error.hint);
      console.error('  Full error:', JSON.stringify(error, null, 2));

      return NextResponse.json(
        {
          error: 'Failed to update profile',
          details: error.message,
          code: error.code,
          hint: error.hint
        },
        { status: 500 }
      );
    }

    console.log('Profile updated successfully:', JSON.stringify(data, null, 2));
    return NextResponse.json({ success: true, profile: data });
  } catch (error) {
    console.error('=== Error in onboarding API ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : String(error));
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('Full error:', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
