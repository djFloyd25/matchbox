-- Create thank_you_messages table
CREATE TABLE IF NOT EXISTS public.thank_you_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  child_name TEXT NOT NULL,
  donor_name TEXT NOT NULL,
  message TEXT NOT NULL,
  sent BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_thank_you_messages_user_id ON public.thank_you_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_thank_you_messages_created_at ON public.thank_you_messages(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.thank_you_messages ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Users can view their own messages
CREATE POLICY "Users can view own messages"
  ON public.thank_you_messages
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own messages
CREATE POLICY "Users can insert own messages"
  ON public.thank_you_messages
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own messages
CREATE POLICY "Users can update own messages"
  ON public.thank_you_messages
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own messages
CREATE POLICY "Users can delete own messages"
  ON public.thank_you_messages
  FOR DELETE
  USING (auth.uid() = user_id);

-- Optional: Donors can view messages sent to them (if you want to implement this later)
-- You would need to link donor_name to actual donor user IDs for this to work properly

-- Add comment to table
COMMENT ON TABLE public.thank_you_messages IS 'Stores thank you messages from children to donors';
