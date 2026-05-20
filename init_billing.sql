-- 1. Create the users_billing table
CREATE TABLE IF NOT EXISTS public.users_billing (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  status TEXT DEFAULT 'trialing',
  trial_start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.users_billing ENABLE ROW LEVEL SECURITY;

-- 3. Create Policy: Users can only read their own billing
CREATE POLICY "Users can view own billing" 
ON public.users_billing 
FOR SELECT 
USING (auth.uid() = user_id);

-- 4. Create Policy: Users can update their own billing (for testing purposes)
CREATE POLICY "Users can update own billing" 
ON public.users_billing 
FOR UPDATE 
USING (auth.uid() = user_id);

-- 5. Trigger Function: Automatically create a billing record when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user_billing()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users_billing (user_id, status, trial_start_date)
  VALUES (new.id, 'trialing', NOW());
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Attach Trigger to auth.users
DROP TRIGGER IF EXISTS on_auth_user_created_billing ON auth.users;
CREATE TRIGGER on_auth_user_created_billing
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_billing();
