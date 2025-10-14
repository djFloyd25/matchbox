-- Add drawing_url column to children table to store the child's drawing separately from their photo
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS drawing_url TEXT;

-- Add comment
COMMENT ON COLUMN public.children.drawing_url IS 'URL to the child''s drawing that shows what makes them happy (shown to donors)';

Create storage bucket for child drawings if it doesn't exist
Note: Run this in Supabase dashboard SQL editor if storage bucket creation is needed
INSERT INTO storage.buckets (id, name, public)
VALUES ('child-drawings', 'child-drawings', true)
ON CONFLICT (id) DO NOTHING;

Create storage policies for child-drawings bucket
Note: These policies should be created in the Supabase dashboard under Storage > Policies

Policy: Allow authenticated users to upload drawings
CREATE POLICY "Authenticated users can upload drawings"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'child-drawings');

Policy: Allow public read access to drawings
CREATE POLICY "Public can view drawings"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'child-drawings');

Policy: Allow authenticated users to update their own drawings
CREATE POLICY "Users can update own drawings"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'child-drawings');

Policy: Allow authenticated users to delete their own drawings
CREATE POLICY "Users can delete own drawings"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'child-drawings');
