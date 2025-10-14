import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/lib/supabase/server'

interface ProcessedFormData {
  first_name: string
  birthday: string // YYYY-MM-DD format
  gender?: string
  grade_level?: string
  interests?: string[]
  bio?: string
  drawing_base64?: string
}

export async function POST(request: NextRequest) {
  try {
    const { imageBase64, organizationId } = await request.json()

    if (!imageBase64 || !organizationId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if Gemini API key is available
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      )
    }

    console.log('[Process Template] Starting OCR processing...')

    // Initialize Gemini AI
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' })

    // Create prompt for form extraction
    const prompt = `You are an OCR expert analyzing a student questionnaire form. Extract ALL information from this handwritten form with high accuracy.

This is a relaxed, friendly form with these labeled fields:
- "full name:" - extract the child's full first name
- "birthday:" - the date they were born
- "gender:" - their gender identity
- "grade level:" - what grade they're in
- "favorite hobbies:" - what they like to do
- "interests:" - their interests (may be on multiple lines)
- "tell about yourself:" - a bio section (may be on multiple lines)
- Drawing section at the bottom - check if there's artwork present

IMPORTANT INSTRUCTIONS:
1. Read ALL handwritten text carefully, even if messy or informal
2. The birthday MUST be converted to YYYY-MM-DD format (e.g., "March 25 2015" or "3/25/15" becomes "2015-03-25")
3. Combine "favorite hobbies" and "interests" into a single interests array
4. Combine all "tell about yourself" text into the bio field
5. Be thorough and accurate

Return a JSON object with this EXACT structure:
{
  "first_name": "string (required)",
  "birthday": "YYYY-MM-DD (required)",
  "gender": "string or null",
  "grade_level": "string or null",
  "interests": ["array", "of", "strings"] or null,
  "bio": "string or null",
  "has_drawing": boolean (true if there's a drawing in the drawing section)
}

CRITICAL:
- Birthday must be valid YYYY-MM-DD format. Convert any date format you see.
- Extract first name only from "full name" field
- Combine hobbies and interests into one array
- Return ONLY valid JSON, no additional text.`

    // Call Gemini Vision API
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: imageBase64,
          mimeType: 'image/jpeg'
        }
      }
    ])

    const response = result.response
    const text = response.text()

    console.log('[Process Template] Gemini response:', text)

    // Parse JSON response
    let formData: ProcessedFormData
    try {
      // Extract JSON from response (in case there's extra text)
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('No JSON found in response')
      }
      formData = JSON.parse(jsonMatch[0])
    } catch (parseError) {
      console.error('[Process Template] Failed to parse Gemini response:', parseError)
      return NextResponse.json(
        { error: 'Failed to parse form data from image' },
        { status: 500 }
      )
    }

    // Validate required fields
    if (!formData.first_name || !formData.birthday) {
      return NextResponse.json(
        { error: 'Could not extract required fields (name and birthday) from form' },
        { status: 400 }
      )
    }

    // Validate birthday format
    const birthdayRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!birthdayRegex.test(formData.birthday)) {
      console.error('[Process Template] Invalid birthday format:', formData.birthday)
      return NextResponse.json(
        { error: 'Invalid birthday format extracted from form' },
        { status: 400 }
      )
    }

    console.log('[Process Template] Extracted form data:', formData)

    // Get server-side Supabase client
    const supabaseServer = await createClient()

    // Upload drawing if present
    let drawingUrl: string | undefined
    if (imageBase64) {
      // We'll extract the drawing section and upload it
      // For now, we'll store the full image and later can crop to just the drawing section
      const drawingFileName = `${organizationId}/${Date.now()}-drawing.jpg`

      // Convert base64 to buffer
      const buffer = Buffer.from(imageBase64, 'base64')

      const { error: uploadError } = await supabaseServer.storage
        .from('child-drawings')
        .upload(drawingFileName, buffer, {
          contentType: 'image/jpeg',
          upsert: false
        })

      if (uploadError) {
        console.error('[Process Template] Error uploading drawing:', uploadError)
      } else {
        // Get public URL
        const { data: urlData } = supabaseServer.storage
          .from('child-drawings')
          .getPublicUrl(drawingFileName)

        drawingUrl = urlData.publicUrl
        console.log('[Process Template] Drawing uploaded:', drawingUrl)
      }
    }

    // Create child record
    const { data: childData, error: childError } = await supabaseServer
      .from('children')
      .insert({
        organization_id: organizationId,
        first_name: formData.first_name,
        birthday: formData.birthday,
        gender: formData.gender || null,
        grade_level: formData.grade_level || null,
        bio: formData.bio || null,
        interests: formData.interests || null,
        photo_url: drawingUrl || null, // Store drawing as photo for now
        status: 'active',
      })
      .select()
      .single()

    if (childError) {
      console.error('[Process Template] Error creating child:', childError)
      return NextResponse.json(
        { error: 'Failed to create child record' },
        { status: 500 }
      )
    }

    console.log('[Process Template] Child created successfully:', childData.id)

    return NextResponse.json({
      success: true,
      childId: childData.id,
      data: {
        first_name: formData.first_name,
        birthday: formData.birthday,
        gender: formData.gender,
        grade_level: formData.grade_level,
        interests: formData.interests,
        bio: formData.bio,
        drawing_url: drawingUrl,
      }
    })

  } catch (error) {
    console.error('[Process Template] Unexpected error:', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred while processing the form' },
      { status: 500 }
    )
  }
}
