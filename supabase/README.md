# Database Setup Instructions

## Running the Migration

You have a few options to run the migration and create the `thank_you_messages` table:

### Option 1: Using Supabase Dashboard (Easiest)
1. Go to your Supabase project dashboard at https://supabase.com
2. Navigate to the SQL Editor (left sidebar)
3. Click "New Query"
4. Copy and paste the contents of `migrations/20250111_create_thank_you_messages.sql`
5. Click "Run" to execute the migration

### Option 2: Using Supabase CLI
If you have Supabase CLI installed:
```bash
# Link your project (first time only)
supabase link --project-ref YOUR_PROJECT_REF

# Push the migration
supabase db push
```

### Option 3: Using a Node.js Script
Create a script to run the migration programmatically (requires Supabase client with service role key).

## Verifying the Table
After running the migration, verify in the Supabase dashboard:
1. Go to "Table Editor"
2. You should see "thank_you_messages" table
3. Check that Row Level Security is enabled

## What This Creates
- `thank_you_messages` table with proper structure
- Indexes for performance
- Row Level Security policies (users can only see/edit their own messages)
- Proper foreign key relationships to auth.users
